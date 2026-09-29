import { useCallback, useEffect, useRef, useState } from "react";
import { SkipBack, SkipForward } from "lucide-react";
import { ARTIST_STATIONS, SPECIAL_STATIONS, GEETMALA_STATIONS } from "@/data/songs";
import { useMusicPlayer } from "@/hooks/useMusicPlayer";
import { useUiSounds } from "@/hooks/useUiSounds";
import Display from "./Display";
import Speaker from "./Speaker";
import VolumeKnob from "./VolumeKnob";

type Mode = "artistes" | "specials" | "geetmala" | null;

export default function VirtualCarvaan() {
  const [on, setOn] = useState(false);
  const [entered, setEntered] = useState(false);
  const [activeMode, setActiveMode] = useState<Mode>(null);
  /* CURRENT STATION — the queue context. Next/prev/auto-advance
     always stay inside this station until the user changes it. */
  const [station, setStation] = useState<string | null>(null);
  const [artisteIdx, setArtisteIdx] = useState(-1);
  const [specialIdx, setSpecialIdx] = useState(-1);
  const [geetmalaIdx, setGeetmalaIdx] = useState(-1);
  const [staticFlash, setStaticFlash] = useState(false);

  const ui = useUiSounds();
  const player = useMusicPlayer();

  const onRef = useRef(on);
  onRef.current = on;

  const stageRef = useRef<HTMLDivElement>(null);
  const [stageW, setStageW] = useState(900);

  /* Measure the object so the rotary knob stays proportional at any scale. */
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) setStageW(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* Tuning blip + display refresh whenever the station queue advances
     to a playable song. Metadata-only skips stay silent. */
  useEffect(() => {
    if (!onRef.current || !player.currentTrack?.previewUrl) return;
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

  /* NOTE: the cabinet is deliberately anchored — no cursor-driven
     movement. Only the controls themselves respond (press, rotate). */

  /* Push the big knob, like a car radio — toggles power. */
  const handlePower = useCallback(() => {
    if (!on) {
      setOn(true);
      ui.powerOn();
      setActiveMode("geetmala");
      setStation("Geetmala");
      setTimeout(() => {
        player.loadDefault(true);
      }, 450);
    } else {
      setOn(false);
      ui.powerOff();
      player.stop();
    }
  }, [on, player, ui]);

  /* ARTISTES key — each press tunes to the next artist station, which
     then plays continuously until the user changes station. */
  const handleArtistes = useCallback(() => {
    if (!on) return;
    ui.tick(1400, 0.02, 0.03);
    const next = (artisteIdx + 1) % ARTIST_STATIONS.length;
    setArtisteIdx(next);
    setSpecialIdx(-1);
    setGeetmalaIdx(-1);
    setActiveMode("artistes");
    setStation(ARTIST_STATIONS[next]);
    player.loadArtist(ARTIST_STATIONS[next], true);
  }, [on, artisteIdx, player, ui]);

  /* SPECIALS key — each press tunes to the next curated station. */
  const handleSpecials = useCallback(() => {
    if (!on) return;
    ui.tick(1400, 0.02, 0.03);
    const next = (specialIdx + 1) % SPECIAL_STATIONS.length;
    const st = SPECIAL_STATIONS[next];
    setSpecialIdx(next);
    setArtisteIdx(-1);
    setGeetmalaIdx(-1);
    setActiveMode("specials");
    setStation(st.label);
    if (st.kind === "favourites") player.loadFavourites(true);
    else player.loadCategory(st.category, true);
  }, [on, specialIdx, player, ui]);

  /* GEETMALA key — each press tunes the next countdown volume.
     Songs stay inside that volume until the user changes station. */
  const handleGeetmala = useCallback(() => {
    if (!on) return;
    ui.tick(1400, 0.02, 0.03);
    const next = (geetmalaIdx + 1) % GEETMALA_STATIONS.length;
    const vol = GEETMALA_STATIONS[next];
    setGeetmalaIdx(next);
    setArtisteIdx(-1);
    setSpecialIdx(-1);
    setActiveMode("geetmala");
    setStation(vol.label);
    player.loadCategory(vol.category, true);
  }, [on, geetmalaIdx, player, ui]);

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

  /* The big dial scales with the cabinet — always substantial, never tiny. */
  const knobSize = Math.max(72, Math.min(168, Math.round(stageW * 0.175)));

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
        ref={stageRef}
      >
        <div className="shell-tilt">
          <div className={`radio-shell ${on ? "on" : "off"} ${staticFlash ? "static" : ""}`}>
            <div className="shell-sheen" aria-hidden="true" />
            <div className="shell-curve" aria-hidden="true" />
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
                    size={knobSize}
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
                {/* key remounts per song: restarts the tiny LCD refresh pulse */}
                <div className="lcd-refresh" key={player.currentTrack?.id ?? "idle"}>
                  <Display
                    on={on}
                    playing={playing}
                    title={player.currentTrack?.title ?? ""}
                    artist={player.currentTrack?.artist ?? ""}
                    category={station ?? player.currentTrack?.category ?? ""}
                    playbackState={player.playbackState}
                  />
                </div>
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

            {/* speaker grille — the whole lower body */}
            <div className="speaker-panel">
              <Speaker on={on} playing={playing} cols={34} rows={15} />
            </div>

            <p className="engraved" aria-hidden="true">tap screen ❚❚&nbsp;&nbsp;·&nbsp;&nbsp;artistes ↻ cycles legends</p>
          </div>
        </div>
        <div className="floor-shadow" aria-hidden="true" />
      </div>
    </div>
  );
}
