import { useCallback, useEffect, useRef, useState } from "react";
import { SkipBack, SkipForward } from "lucide-react";
import { useMusicPlayer } from "@/hooks/useMusicPlayer";
import { useUiSounds } from "@/hooks/useUiSounds";
import Display from "./Display";
import Speaker from "./Speaker";
import VolumeKnob from "./VolumeKnob";

/** The three round silver keys on the real hardware — wired to real playlists. */
const ARTISTES = ["Kishore Kumar", "Lata Mangeshkar", "Mohammed Rafi", "Asha Bhosle"];
const SPECIALS_MIX = ["Romance", "Rain", "Travel"];

type Mode = "artistes" | "specials" | "geetmala" | null;

export default function VirtualCarvaan() {
  const [on, setOn] = useState(false);
  const [entered, setEntered] = useState(false);
  const [activeMode, setActiveMode] = useState<Mode>(null);
  const [artisteIdx, setArtisteIdx] = useState(0);
  const [staticFlash, setStaticFlash] = useState(false);

  const ui = useUiSounds();
  const player = useMusicPlayer();

  const onRef = useRef(on);
  onRef.current = on;

  const tiltRef = useRef<HTMLDivElement>(null);

  /* Static burst whenever the current track changes. */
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

  /* Subtle tactile tilt: hovering the object shifts its light, not its layout. */
  const handleTilt = useCallback((e: React.MouseEvent) => {
    const el = tiltRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
    const py = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
    el.style.setProperty("--tx", `${(px * 3).toFixed(2)}deg`);
    el.style.setProperty("--ty", `${(-py * 3).toFixed(2)}deg`);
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

  /* ARTISTES key — each press tunes to the next legend. Real playlists, real data. */
  const handleArtistes = useCallback(() => {
    if (!on) return;
    ui.tick(1400, 0.02, 0.03);
    const next = (artisteIdx + 1) % ARTISTES.length;
    setArtisteIdx(next);
    setActiveMode("artistes");
    player.loadArtist(ARTISTES[next], true);
  }, [on, artisteIdx, player, ui]);

  /* SPECIALS key — a mixed tape of romance, rain and travel. */
  const handleSpecials = useCallback(() => {
    if (!on) return;
    ui.tick(1400, 0.02, 0.03);
    setActiveMode("specials");
    player.loadMix(SPECIALS_MIX, true);
  }, [on, player, ui]);

  /* GEETMALA key — the evergreen countdown, the whole shelf. */
  const handleGeetmala = useCallback(() => {
    if (!on) return;
    ui.tick(1400, 0.02, 0.03);
    setActiveMode("geetmala");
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

  const handleDisplayKey = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleDisplayTap();
      }
    },
    [handleDisplayTap]
  );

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

  const playing = player.playbackState === "playing";

  const modeBtn = (label: string, active: boolean, fn: () => void) => (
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
      {/* studio: wall, spotlight, table */}
      <div className="wall" aria-hidden="true" />
      <div className="spot" aria-hidden="true" />
      <div className="table" aria-hidden="true" />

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
            <div className="shell-curve" aria-hidden="true" />
            <span className="clasp left" aria-hidden="true" />
            <span className="clasp right" aria-hidden="true" />
            <span className="screw tl" aria-hidden="true" />
            <span className="screw tr" aria-hidden="true" />
            <span className="screw bl" aria-hidden="true" />
            <span className="screw br" aria-hidden="true" />

            {/* top blue face: three silver keys + the big knob */}
            <div className="face-top">
              <div className="modes">
                {modeBtn("Artistes", activeMode === "artistes", handleArtistes)}
                {modeBtn("Specials", activeMode === "specials", handleSpecials)}
                {modeBtn("Geetmala", activeMode === "geetmala", handleGeetmala)}
              </div>
              <div className="big-knob">
                <span className="knurl" aria-hidden="true">
                  <VolumeKnob
                    label="Volume — push for power"
                    value={player.volume}
                    onChange={player.setVolume}
                    on={on}
                    size={96}
                    onPush={handlePower}
                    onTick={() => ui.tick(1600, 0.02, 0.03)}
                  />
                </span>
                <span className="knob-engraved" aria-hidden="true">Vol · push ⏻</span>
              </div>
            </div>

            <div className="chrome-strip" aria-hidden="true" />

            {/* black band: LCD + prev/next + on-air lamp */}
            <div className="band">
              <div
                className="display-tap"
                onClick={handleDisplayTap}
                onKeyDown={handleDisplayKey}
                tabIndex={0}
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
                <div className="band-keys">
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
                <div className="band-lamprow" aria-hidden="true">
                  <span className={`band-led ${playing ? "lit" : ""}`} />
                  <span className="band-ledlabel">On air</span>
                </div>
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

            <p className="engraved" aria-hidden="true">tap screen ❚❚&nbsp;&nbsp;·&nbsp;&nbsp;artistes ↻ cycles legends</p>
          </div>
        </div>
        <div className="floor-shadow" aria-hidden="true" />
      </div>
    </div>
  );
}
