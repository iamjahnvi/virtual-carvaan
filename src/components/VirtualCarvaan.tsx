import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { presets, songs, type Song } from "@/data/songs";
import { findFact } from "@/data/facts";
import { memories } from "@/data/memories";
import { useMusicPlayer } from "@/hooks/useMusicPlayer";
import { useUiSounds } from "@/hooks/useUiSounds";
import Display from "./Display";
import Speaker from "./Speaker";
import VolumeKnob from "./VolumeKnob";
import StationKnob from "./StationKnob";
import ControlButtons from "./ControlButtons";
import PowerButton from "./PowerButton";
import PresetButtons from "./PresetButtons";

const pad = (n: number) => String(n + 1).padStart(2, "0");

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

  const handlePower = useCallback(() => {
    if (!on) {
      setOn(true);
      ui.powerOn();
      setTimeout(() => {
        if (activeCategory) {
          player.loadCategory(activeCategory, true);
        } else {
          player.loadDefault(true);
        }
      }, 450);
    } else {
      setOn(false);
      ui.powerOff();
      player.stop();
    }
  }, [on, activeCategory, player, ui]);

  const handlePreset = useCallback(
    (cat: string) => {
      setActiveCategory(cat);
      if (on) player.loadCategory(cat, true);
    },
    [on, player]
  );

  const handleStation = useCallback(
    (dir: 1 | -1) => {
      if (!on) return;
      if (dir > 0) player.next();
      else player.prev();
    },
    [on, player]
  );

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
    ? "the shop is quiet — press power"
    : player.playbackState === "loading"
      ? "tuning the dial…"
      : player.currentTrack
        ? `${playing ? "now playing" : "paused"} · ${player.currentTrack.title}`
        : "warming up the valves…";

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
            <div className={`radio-shell ${on ? "on" : "off"} ${staticFlash ? "static" : ""}`}>
              <div className="shell-sheen" aria-hidden="true" />
              <div className="radio-body">
                <div className="speaker-panel">
                  <Speaker on={on} playing={playing} />
                  <span className="grille-brand">Carvaan</span>
                  <span className="grille-plate">Royal Blue · Saregama tribute</span>
                </div>

                <div className="control-panel">
                  <div className="panel-header">
                    <span className="brand-plate">Virtual Carvaan</span>
                    <div className="power-slot">
                      <span className={`power-invite ${on ? "hide" : ""}`}>press</span>
                      <PowerButton on={on} onToggle={handlePower} />
                    </div>
                  </div>

                  <div className="panel-main">
                    <div className="display-slot">
                      <Display
                        on={on}
                        playing={playing}
                        title={player.currentTrack?.title ?? ""}
                        artist={player.currentTrack?.artist ?? ""}
                        category={player.currentTrack?.category ?? ""}
                        playbackState={player.playbackState}
                      />
                    </div>
                    <div className="volume-slot">
                      <VolumeKnob
                        label="VOLUME"
                        value={player.volume}
                        onChange={player.setVolume}
                        on={on}
                        size={62}
                        onTick={() => ui.tick(1600, 0.02, 0.03)}
                      />
                    </div>
                  </div>

                  <div className="panel-controls">
                    <ControlButtons
                      on={on}
                      playing={playing}
                      onToggle={player.toggle}
                      onNext={player.next}
                      onPrev={player.prev}
                      onTick={() => ui.tick(2000, 0.02, 0.03)}
                    />
                    <span className={`ctrl-led ${playing ? "lit" : ""}`} aria-hidden="true" />
                  </div>

                  <div className="panel-presets">
                    <PresetButtons
                      presets={presets}
                      active={activeCategory}
                      on={on}
                      onSelect={handlePreset}
                      onTick={() => ui.tick(1400, 0.02, 0.03)}
                    />
                  </div>

                  <div className="panel-footer">
                    <div className="progress-bar" aria-hidden="true">
                      <div
                        className="progress-fill"
                        style={{
                          width: player.duration
                            ? `${(player.progress / player.duration) * 100}%`
                            : "0%",
                        }}
                      />
                    </div>
                    <div className="station-slot">
                      <StationKnob
                        label="TUNE"
                        on={on}
                        size={70}
                        onChange={handleStation}
                        onTick={() => ui.tick(1200, 0.02, 0.03)}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="shell-foot" aria-hidden="true">
                <span className="shell-screw" />
                <span className="shell-screw" />
              </div>
            </div>
          </div>
          <div className="floor-shadow" aria-hidden="true" />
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
