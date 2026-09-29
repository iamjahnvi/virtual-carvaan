import { useCallback, useEffect, useRef, useState } from "react";
import type { Track, PlaybackState } from "@/types/music";
import type { Mood } from "@/data/songs";
import { musicService } from "@/services/musicService";

export type MusicPlayer = {
  playlist: Track[];
  currentIndex: number;
  currentTrack: Track | null;
  playbackState: PlaybackState;
  volume: number;
  progress: number;
  duration: number;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  setVolume: (v: number) => void;
  seek: (fraction: number) => void;
  /** Jump to a track inside the currently loaded playlist and play it. */
  playAt: (index: number) => void;
  loadCategory: (category: string, autoplay: boolean) => Promise<void>;
  loadArtist: (artist: string, autoplay: boolean) => Promise<void>;
  loadMix: (categories: string[], autoplay: boolean) => Promise<void>;
  loadFavourites: (autoplay: boolean) => Promise<void>;
  loadMood: (mood: Mood, autoplay: boolean) => Promise<void>;
  loadDefault: (autoplay: boolean) => Promise<void>;
  stop: () => void;
};

export function useMusicPlayer(): MusicPlayer {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playbackState, setPlaybackState] = useState<PlaybackState>("idle");
  const [volume, setVolumeState] = useState(0.7);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const playlistRef = useRef(playlist);
  playlistRef.current = playlist;
  const indexRef = useRef(currentIndex);
  indexRef.current = currentIndex;
  const consecutiveErrorsRef = useRef(0);
  const loadIdRef = useRef(0);
  const nextRef = useRef<() => void>(() => {});

  if (!audioRef.current && typeof Audio !== "undefined") {
    audioRef.current = new Audio();
    audioRef.current.preload = "metadata";
  }

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = volume;
  }, [volume]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    const onTime = () => {
      setProgress(el.currentTime);
      setDuration(el.duration || 0);
    };
    const onEnd = () => {
      setPlaybackState("paused");
      nextRef.current();
    };
    const onError = () => {
      consecutiveErrorsRef.current++;
      const len = playlistRef.current.length;
      if (consecutiveErrorsRef.current < len) {
        setPlaybackState("error");
        setTimeout(() => nextRef.current(), 800);
      } else {
        setPlaybackState("no-signal");
      }
    };
    const onPlayEvt = () => {
      consecutiveErrorsRef.current = 0;
      setPlaybackState("playing");
    };
    const onPauseEvt = () => {
      setPlaybackState((s) => (s === "playing" ? "paused" : s));
    };

    el.addEventListener("timeupdate", onTime);
    el.addEventListener("ended", onEnd);
    el.addEventListener("error", onError);
    el.addEventListener("play", onPlayEvt);
    el.addEventListener("pause", onPauseEvt);

    return () => {
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("ended", onEnd);
      el.removeEventListener("error", onError);
      el.removeEventListener("play", onPlayEvt);
      el.removeEventListener("pause", onPauseEvt);
    };
  }, []);

  const loadTrack = useCallback((track: Track, autoplay: boolean) => {
    const el = audioRef.current;
    if (!el || !track.previewUrl) return;
    setPlaybackState("loading");
    el.src = track.previewUrl;
    el.load();
    if (autoplay) {
      el.play().catch(() => {
        setPlaybackState((s) => (s === "loading" ? "paused" : s));
      });
    }
  }, []);

  /**
   * Step through the CURRENT station queue, wrapping around at the ends.
   * Entries without audio (metadata-only library records) are skipped
   * instantly and silently, so a station always keeps playing.
   * Never leaves the loaded queue.
   */
  const playIndex = useCallback(
    (start: number, dir: 1 | -1, autoplay: boolean) => {
      const list = playlistRef.current;
      if (list.length === 0) return;
      for (let n = 0; n < list.length; n++) {
        const idx = (((start + n * dir) % list.length) + list.length) % list.length;
        if (list[idx].previewUrl) {
          setCurrentIndex(idx);
          loadTrack(list[idx], autoplay);
          return;
        }
      }
      setPlaylist([]);
      setCurrentIndex(0);
      setPlaybackState("no-signal");
    },
    [loadTrack]
  );
  const playIndexRef = useRef(playIndex);
  playIndexRef.current = playIndex;

  const next = useCallback(() => {
    playIndexRef.current(indexRef.current + 1, 1, true);
  }, []);
  nextRef.current = next;

  const prev = useCallback(() => {
    const el = audioRef.current;
    if (el && el.currentTime > 3) {
      el.currentTime = 0;
      setProgress(0);
      return;
    }
    playIndexRef.current(indexRef.current - 1, -1, true);
  }, []);

  const play = useCallback(() => {
    const el = audioRef.current;
    if (!el || !el.src) return;
    el.play().catch(() => {
      setPlaybackState((s) => (s === "loading" ? "paused" : s));
    });
  }, []);

  const playAt = useCallback(
    (index: number) => {
      const list = playlistRef.current;
      if (list.length === 0) return;
      const idx = ((index % list.length) + list.length) % list.length;
      if (list[idx].previewUrl) {
        setCurrentIndex(idx);
        loadTrack(list[idx], true);
      } else {
        playIndexRef.current(idx + 1, 1, true);
      }
    },
    [loadTrack]
  );

  const pause = useCallback(() => {
    audioRef.current?.pause();
  }, []);

  const toggle = useCallback(() => {
    if (playbackState === "playing") pause();
    else play();
  }, [playbackState, play, pause]);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    setVolumeState(clamped);
    if (audioRef.current) audioRef.current.volume = clamped;
  }, []);

  const seek = useCallback((fraction: number) => {
    const el = audioRef.current;
    if (!el || !el.duration) return;
    el.currentTime = fraction * el.duration;
    setProgress(el.currentTime);
  }, []);

  const stop = useCallback(() => {
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.src = "";
    }
    setPlaybackState("idle");
    setProgress(0);
    setDuration(0);
  }, []);

  const loadPlaylist = useCallback(
    async (fetcher: () => Promise<Track[]>, autoplay: boolean) => {
      const id = ++loadIdRef.current;
      const el = audioRef.current;
      if (el) {
        el.pause();
        el.src = "";
      }
      setPlaybackState("loading");
      try {
        const tracks = await fetcher();
        if (id !== loadIdRef.current) return;
        if (tracks.length === 0) {
          setPlaybackState("no-signal");
          setPlaylist([]);
          setCurrentIndex(0);
          return;
        }
        setPlaylist(tracks);
        consecutiveErrorsRef.current = 0;
        // keep the ref in sync immediately so queue stepping sees the new list
        playlistRef.current = tracks;
        if (autoplay) {
          setCurrentIndex(0);
          playIndexRef.current(0, 1, true);
        } else {
          setCurrentIndex(0);
          setPlaybackState("paused");
        }
      } catch {
        if (id !== loadIdRef.current) return;
        setPlaybackState("no-signal");
        setPlaylist([]);
        setCurrentIndex(0);
      }
    },
    [loadTrack]
  );

  const loadCategory = useCallback(
    async (category: string, autoplay: boolean) => {
      await loadPlaylist(() => musicService.searchByCategory(category), autoplay);
    },
    [loadPlaylist]
  );

  const loadArtist = useCallback(
    async (artist: string, autoplay: boolean) => {
      await loadPlaylist(() => musicService.searchByArtist(artist), autoplay);
    },
    [loadPlaylist]
  );

  const loadMix = useCallback(
    async (categories: string[], autoplay: boolean) => {
      await loadPlaylist(() => musicService.searchByCategories(categories), autoplay);
    },
    [loadPlaylist]
  );

  const loadFavourites = useCallback(
    async (autoplay: boolean) => {
      await loadPlaylist(() => musicService.searchFavourites(), autoplay);
    },
    [loadPlaylist]
  );

  const loadMood = useCallback(
    async (mood: Mood, autoplay: boolean) => {
      await loadPlaylist(() => musicService.searchByMood(mood), autoplay);
    },
    [loadPlaylist]
  );

  const loadDefault = useCallback(
    async (autoplay: boolean) => {
      await loadPlaylist(() => musicService.searchDefault(), autoplay);
    },
    [loadPlaylist]
  );

  const currentTrack = playlist[currentIndex] ?? null;

  return {
    playlist,
    currentIndex,
    currentTrack,
    playbackState,
    volume,
    progress,
    duration,
    play,
    pause,
    toggle,
    next,
    prev,
    playAt,
    setVolume,
    seek,
    loadCategory,
    loadArtist,
    loadMix,
    loadFavourites,
    loadMood,
    loadDefault,
    stop,
  };
}
