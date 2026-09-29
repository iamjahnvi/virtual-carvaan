import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SkipBack, SkipForward } from "lucide-react";
import { presets, songs, type Song } from "@/data/songs";
import { findFact } from "@/data/facts";
import { memories } from "@/data/memories";
import { useMusicPlayer } from "@/hooks/useMusicPlayer";
import { useUiSounds } from "@/hooks/useUiSounds";
import Display from "./Display";
import Speaker from "./Speaker";
import VolumeKnob from "./VolumeKnob";

const pad = (n: number) => String(n + 1).padStart(2, "0");

/** The three round silver keys on the real hardware — wired to real playlists. */
const ARTISTES = ["Kishore Kumar", "Lata Mangeshkar", "Mohammed Rafi", "Asha Bhosle"];
const SPECIALS_MIX = ["Romance", "Rain", "Travel"];

type Mode = "artistes" | "specials" | "geetmala" | null;

/** Live wall-clock for the corner of the scene — real time, like saloon's "2:15 pm". */
function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(t);
  }, []);
  let h = now.getHours() % 12;
  if (h === 0) h = 12;
  const m = String(now.getMinutes()).padStart(2, "0");
  const ap = now.getHours() >= 12 ? "pm" : "am";
  return `${h}:${m} ${ap}`;
}

export default function VirtualCarvaan() {
  const [on, setOn] = useState(false);
  const [entered, setEntered] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeMode, setActiveMode] = useState<Mode>(null);
  const [artisteIdx, setArtisteIdx] = useState(0);
  const [staticFlash, setStaticFlash] = useState(false);
  const [memory, setMemory] = useState<string | null>(null);
  const [shelfOpen, setShelfOpen] = useState(false);
  const [chitOpen, setChitOpen] = useState(false);

  const ui = useUiSounds();
  const player = useMusicPlayer();
  const clock = useClock();

  const onRef = useRef(on);
  onRef.current = on;

  const tiltRef = useRef<HTMLDivElement>(null);

  /* Static burst whenever the current track changes — same behaviour as before. */
  useEffect(() => {
    if (!onRef.current || !player.currentTrack) return;
    setStaticFlash(true);
    ui.staticBurst(0.25);
    const t = setTimeout(() => setStaticFlash(false), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.currentTrack]);

  /* Entrance animation. */
  useEffect(() => {
    const t = setTimeout(() => setEntered(true), 80);
    return () => clearTimeout(t);
  }, []);

  /* Close floating layers on Escape. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShelfOpen(false);
        setChitOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* Subtle tactile tilt: hovering the object shifts its light, not its layout. */
  const handleTilt = useCallback((e: React.MouseEvent) => {
    const el = tiltRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
    const py = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
    el.style.setProperty("--tx", `${(px * 4).toFixed(2)}deg`);
    el.style.setProperty("--ty", `${(-py * 4).toFixed(2)}deg`);
    el.style.setProperty("--lx", `${(50 + px * 30).toFixed(1)}%`);
  }, []);

  const resetTilt = useCallback(() => {
    const el = tiltRef.current;
    if (!el) return;
    el.style.setProperty("--tx", "0deg");
    el.style.setProperty("--ty", "0deg");
    el.style.setProperty("--lx", "50%");
  }, []);

  /* Push the big knob, like a car radio — toggles power. */
  const handlePower = useCallback(() => {
    if (!on) {
      setOn(true);
      ui.powerOn();
      setActiveMode("geetmala");
      setTimeout(() => {
        player.loadDefault(true);
      }, 450);
    } else {
      setOn(false);
      ui.powerOff();
      player.stop();
    }
  }, [on, player, ui]);

  const handlePreset = useCallback(
    (cat: string) => {
      setActiveCategory(cat);
      setActiveMode(null);
      if (on) player.loadCategory(cat, true);
    },
    [on, player]
  );

  /* ARTISTES key — each press tunes to the next legend. Real playlists, real data. */
  const handleArtistes = useCallback(() => {
    if (!on) return;
    ui.tick(1400, 0.02, 0.03);
    const next = (artisteIdx + 1) % ARTISTES.length;
    setArtisteIdx(next);
    setActiveMode("artistes");
    setActiveCategory(null);
    player.loadArtist(ARTISTES[next], true);
  }, [on, artisteIdx, player, ui]);

  /* SPECIALS key — a mixed tape of romance, rain and travel. */
  const handleSpecials = useCallback(() => {
    if (!on) return;
    ui.tick(1400, 0.02, 0.03);
    setActiveMode("specials");
    setActiveCategory(null);
    player.loadMix(SPECIALS_MIX, true);
  }, [on, player, ui]);

  /* GEETMALA key — the evergreen countdown, the whole shelf. */
  const handleGeetmala = useCallback(() => {
    if (!on) return;
    ui.tick(1400, 0.02, 0.03);
    setActiveMode("geetmala");
    setActiveCategory(null);
    player.loadDefault(true);
  }, [on, player, ui]);

  /* Tap the LCD — pauses and resumes, like tapping a real display. */
  const handleDisplayTap = useCallback(() => {
    if (!on) {
      handlePower();
      return;
    }
    ui.tick(2000, 0.02, 0.03);
    player.toggle();
  }, [on, handlePower, player, ui]);

  const handlePrev = useCallback(() => {
    if (!on) return;
    ui.tick(2000, 0.02, 0.03);
    player.prev();
  }, [on, player, ui]);

  const handleNext = useCallback(() => {
    if (!on) return;
    ui.tick(2000, 0.02, 0.03);
    player.next();
  }, [on, player, ui]);

  const askMemory = useCallback(() => {
    ui.tick(1600, 0.03, 0.04);
    setMemory(memories[Math.floor(Math.random() * memories.length)]);
    setChitOpen(true);
  }, [ui]);

  /**
   * Play one exact song from the shelf drawer.
   * Powers on first if needed, then loads its station and jumps to it.
   */
  const handleSongSelect = useCallback(
    (song: Song) => {
      ui.tick(1800, 0.03, 0.04);
      const inCategory = songs.filter((s) => s.category === song.category);
      const idx = Math.max(
        0,
        inCategory.findIndex((s) => s.audio === song.audio && s.title === song.title)
      );
      if (!onRef.current) {
        setActiveCategory(song.category);
        setActiveMode(null);
        setOn(true);
        ui.powerOn();
        window.setTimeout(() => {
          player.loadCategory(song.category, true).then(() => {
            if (idx > 0) player.playAt(idx);
          });
        }, 450);
        return;
      }
      setActiveCategory(song.category);
      setActiveMode(null);
      if (player.playlist.length > 0 && activeCategory === song.category) {
        player.playAt(idx);
      } else {
        player.loadCategory(song.category, true).then(() => {
          if (idx > 0) player.playAt(idx);
        });
      }
    },
    [activeCategory, player, ui]
  );

  const fact = useMemo(() => {
    const t = player.currentTrack;
    if (!t) return null;
    return findFact({ title: t.title, artist: t.artist, category: t.category });
  }, [player.currentTrack]);

  const playing = player.playbackState === "playing";

  const groups = useMemo(
    () =>
      presets
        .map((p) => ({
          preset: p,
          list: songs.filter((s) => s.category === p.category),
        }))
        .filter((g) => g.list.length > 0),
    []
  );

  const shelfCount = useMemo(() => groups.reduce((n, g) => n + g.list.length, 0), [groups]);

  let songNo = 0;

  const statusLine = !on
    ? "the shop is quiet — push the big knob"
    : player.playbackState === "loading"
      ? "tuning the dial…"
      : player.currentTrack
        ? `${playing ? "now playing" : "paused"} · ${player.currentTrack.title}`
        : "warming up the valves…";

  const modeBtn = (label: string, mode: Mode, active: boolean, fn: () => void) => (
    <span className="mode-key" key={label}>
      <span className="mode-label">{label}</span>
      <button
        className={`mode-btn ${active ? "active" : ""} ${on ? "" : "disabled"}`}
        onClick={fn}
        disabled={!on}
        aria-pressed={active}
        aria-label={label}
      >
        <span className="mode-btn-face" aria-hidden="true" />
      </button>
    </span>
  );

  return (
    <div className="carvaan-page">
      {/* sunlit illustrated-world backdrop (pure CSS) */}
      <div className="sky" aria-hidden="true" />
      <div className="sun" aria-hidden="true" />
      <div className="cloud c1" aria-hidden="true" />
      <div className="cloud c2" aria-hidden="true" />
      <div className="rooftops" aria-hidden="true" />
      <div className="ground" aria-hidden="true" />
      <div className="bg-grain" aria-hidden="true" />

      {/* ---------- environmental corners ---------- */}
      <div className="corner tl">{clock}</div>
      <div className="corner tr">Royal Blue · № 01</div>
      <div className="corner bl">
        <span className={`live-dot ${playing ? "lit" : ""}`} aria-hidden="true" />
        <span className="bl-text">{statusLine}</span>
      </div>
      <div className="corner br">
        <button className="env-btn" onClick={() => { ui.tick(1600, 0.03, 0.04); setShelfOpen(true); }}>
          सूची · shelf ↗
        </button>
        <button className="env-btn" onClick={askMemory}>
          याद · memory ↗
        </button>
      </div>

      {/* ---------- sign-painted Devanagari, part of the scene ---------- */}
      <div className="deva-field" aria-label="वर्चुअल कारवाँ">
        <span className="deva-small">वर्चुअल</span>
        <span className="deva-giant">कारवाँ</span>
      </div>

      {/* ---------- THE CARVAAN — the website ---------- */}
      <div className="object-wrap">
        <div
          className={`carvaan-stage ${entered ? "entered" : ""}`}
          onMouseMove={handleTilt}
          onMouseLeave={resetTilt}
        >
          <div className="shell-tilt" ref={tiltRef}>
            {/* carry handle */}
            <div className="handle" aria-hidden="true">
              <span className="handle-arm left" />
              <span className="handle-grip" />
              <span className="handle-arm right" />
            </div>

            <div className={`radio-shell ${on ? "on" : "off"} ${staticFlash ? "static" : ""}`}>
              <div className="shell-sheen" aria-hidden="true" />
              <span className="clasp left" aria-hidden="true" />
              <span className="clasp right" aria-hidden="true" />

              {/* top blue face: three silver keys + the big knob */}
              <div className="face-top">
                <div className="modes">
                  {modeBtn("Artistes", "artistes", activeMode === "artistes", handleArtistes)}
                  {modeBtn("Specials", "specials", activeMode === "specials", handleSpecials)}
                  {modeBtn("Geetmala", "geetmala", activeMode === "geetmala", handleGeetmala)}
                </div>
                <div className="big-knob">
                  <VolumeKnob
                    label="Volume — push for power"
                    value={player.volume}
                    onChange={player.setVolume}
                    on={on}
                    size={104}
                    onPush={handlePower}
                    onTick={() => ui.tick(1600, 0.02, 0.03)}
                  />
                </div>
              </div>

              <div className="chrome-strip" aria-hidden="true" />

              {/* black band: LCD + prev/next */}
              <div className="band">
                <div
                  className="display-tap"
                  onClick={handleDisplayTap}
                  title={on ? "Tap to pause / resume" : "Tap to switch on"}
                  role="button"
                  aria-label={on ? (playing ? "Pause" : "Play") : "Switch on"}
                >
                  <Display
                    on={on}
                    playing={playing}
                    title={player.currentTrack?.title ?? ""}
                    artist={player.currentTrack?.artist ?? ""}
                    category={player.currentTrack?.category ?? ""}
                    playbackState={player.playbackState}
                  />
                </div>
                <div className="band-btns">
                  <button
                    className={`band-btn ${on ? "" : "disabled"}`}
                    onClick={handlePrev}
                    disabled={!on}
                    aria-label="Previous song"
                  >
                    <SkipBack size={13} strokeWidth={2.6} />
                  </button>
                  <button
                    className={`band-btn ${on ? "" : "disabled"}`}
                    onClick={handleNext}
                    disabled={!on}
                    aria-label="Next song"
                  >
                    <SkipForward size={13} strokeWidth={2.6} />
                  </button>
                </div>
                <div className="progress-hairline" aria-hidden="true">
                  <div
                    className="progress-hairline-fill"
                    style={{
                      width: player.duration
                        ? `${(player.progress / player.duration) * 100}%`
                        : "0%",
                    }}
                  />
                </div>
              </div>

              <div className="chrome-strip" aria-hidden="true" />

              {/* speaker grille */}
              <div className="speaker-panel">
                <Speaker on={on} playing={playing} cols={26} rows={12} />
              </div>
            </div>
          </div>
          <div className="floor-shadow" aria-hidden="true" />
          <p className="object-caption">tap the screen to pause · push the big knob for power</p>
        </div>
      </div>

      {/* ---------- shelf drawer (the library, hidden until called) ---------- */}
      <div className={`scrim ${shelfOpen ? "show" : ""}`} onClick={() => setShelfOpen(false)} aria-hidden="true" />
      <aside className={`shelf ${shelfOpen ? "open" : ""}`} aria-label="Song shelf" aria-hidden={!shelfOpen}>
        <div className="shelf-head">
          <span className="shelf-title">सूची — {shelfCount} songs</span>
          <button className="shelf-close" onClick={() => setShelfOpen(false)} aria-label="Close shelf">✕</button>
        </div>
        <div className="shelf-body">
          {groups.map((g) => (
            <div className="shelf-group" key={g.preset.category}>
              <button
                className={`shelf-station ${activeCategory === g.preset.category ? "is-active" : ""}`}
                onClick={() => handlePreset(g.preset.category)}
              >
                {g.preset.label}
              </button>
              <ol className="song-list">
                {g.list.map((s) => {
                  songNo += 1;
                  const no = pad(songNo - 1);
                  const isActive =
                    !!player.currentTrack &&
                    player.currentTrack.title === s.title &&
                    player.currentTrack.previewUrl === s.audio;
                  return (
                    <li key={`${s.category}-${s.audio}-${s.title}`}>
                      <button
                        className={`song-row ${isActive ? "is-active" : ""}`}
                        onClick={() => handleSongSelect(s)}
                        aria-current={isActive}
                      >
                        <span className="song-no" aria-hidden="true">{no}</span>
                        <span className="song-main">
                          <span className="song-title">{s.title}</span>
                          <span className="song-artist">{s.artist}</span>
                        </span>
                        <span className="song-state" aria-hidden="true">
                          {isActive ? (playing ? "●" : "❚❚") : ""}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      </aside>

      {/* ---------- memory chit (yaadein, hidden until called) ---------- */}
      <div className={`scrim ${chitOpen && !shelfOpen ? "show" : ""}`} onClick={() => setChitOpen(false)} aria-hidden="true" />
      <aside className={`chit ${chitOpen ? "open" : ""}`} aria-label="A memory" aria-hidden={!chitOpen}>
        <span className="chit-label">याद · a memory, on request</span>
        <p className="chit-quote">{memory ?? "“One radio. One room. Endless songs.”"}</p>
        {on && fact && <p className="chit-fact">Did you know? {fact}</p>}
        <div className="chit-row">
          <button className="chit-btn" onClick={askMemory}>Another ↻</button>
          <button className="chit-btn ghost" onClick={() => setChitOpen(false)}>Back to the radio</button>
        </div>
      </aside>

    </div>
  );
}
