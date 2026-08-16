// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import { presets, moods, type Mood } from "@/data/songs";
// import { findFact } from "@/data/facts";
// import { memories } from "@/data/memories";
// import { useMusicPlayer } from "@/hooks/useMusicPlayer";
// import { useUiSounds } from "@/hooks/useUiSounds";
// import Display from "./Display";
// import Speaker from "./Speaker";
// import VolumeKnob from "./VolumeKnob";
// import StationKnob from "./StationKnob";
// import ControlButtons from "./ControlButtons";
// import PowerButton from "./PowerButton";
// import PresetButtons from "./PresetButtons";
// // import MoodSelector from "./MoodSelector";
// // import MemoryMessage from "./MemoryMessage";
// import SongFact from "./SongFact";
// import AmbientBackground from "./AmbientBackground";

// export default function VirtualCarvaan() {
//   const [on, setOn] = useState(false);
//   const [entered, setEntered] = useState(false);
//   const [activeCategory, setActiveCategory] = useState<string | null>(null);
//   const [activeMood, setActiveMood] = useState<string | null>(null);
//   const [atmosphere, setAtmosphere] = useState<Mood["atmosphere"]>("default");
//   const [memory, setMemory] = useState<string | null>(null);
//   const [staticFlash, setStaticFlash] = useState(false);

//   const ui = useUiSounds();
//   const player = useMusicPlayer();

//   const onRef = useRef(on);
//   onRef.current = on;

//   // static burst whenever the current track changes
//   useEffect(() => {
//     if (!onRef.current || !player.currentTrack) return;
//     setStaticFlash(true);
//     ui.staticBurst(0.25);
//     const t = setTimeout(() => setStaticFlash(false), 250);
//     return () => clearTimeout(t);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [player.currentTrack]);

//   // entrance animation
//   useEffect(() => {
//     const t = setTimeout(() => setEntered(true), 80);
//     return () => clearTimeout(t);
//   }, []);

//   const handlePower = useCallback(() => {
//     if (!on) {
//       setOn(true);
//       ui.powerOn();
//       setTimeout(() => {
//         if (activeMood) {
//           const mood = moods.find((m) => m.label === activeMood);
//           if (mood) {
//             player.loadMood(mood, true);
//             return;
//           }
//         }
//         if (activeCategory) {
//           player.loadCategory(activeCategory, true);
//         } else {
//           player.loadDefault(true);
//         }
//       }, 450);
//     } else {
//       setOn(false);
//       ui.powerOff();
//       player.stop();
//     }
//   }, [on, activeCategory, activeMood, player, ui]);

//   const handlePreset = useCallback(
//     (cat: string) => {
//       setActiveMood(null);
//       setActiveCategory(cat);
//       if (on) player.loadCategory(cat, true);
//     },
//     [on, player]
//   );

//   const handleMood = useCallback(
//     (m: Mood) => {
//       setActiveMood(m.label);
//       setAtmosphere(m.atmosphere);
//       setActiveCategory(m.categories[0]);
//       if (on) player.loadMood(m, true);
//     },
//     [on, player]
//   );

//   const handleStation = useCallback(
//     (dir: 1 | -1) => {
//       if (!on) return;
//       if (dir > 0) player.next();
//       else player.prev();
//     },
//     [on, player]
//   );

//   const askMemory = useCallback(() => {
//     const m = memories[Math.floor(Math.random() * memories.length)];
//     setMemory(m);
//   }, []);

//   const fact = useMemo(() => {
//     const t = player.currentTrack;
//     if (!t) return null;
//     return findFact({ title: t.title, artist: t.artist, category: t.category });
//   }, [player.currentTrack]);

//   const playing = player.playbackState === "playing";

//   return (
//     <>
//       <AmbientBackground atmosphere={atmosphere} on={on} />
//       <div className={`carvaan-stage ${entered ? "entered" : ""}`}>
//       {!on && (
//         <div className="title-screen">
//           <h1>VIRTUAL CARVAAN</h1>
//           <button className="turn-on" onClick={handlePower}>
//             TURN IT ON
//           </button>
//         </div>
//       )}
//       <div className={`device-shell ${on ? "on" : ""} ${staticFlash ? "static" : ""}`}>
//         {/* top bar: brand + power */}
//         <div className="device-topbar">
//           <div className="brand">
//             <span className="brand-mark">VC</span>
//             <span className="brand-name">Virtual Carvaan</span>
//           </div>
//           <PowerButton on={on} onToggle={handlePower} />
//         </div>

//         {/* display */}
//         <Display
//           on={on}
//           playing={playing}
//           title={player.currentTrack?.title ?? ""}
//           artist={player.currentTrack?.artist ?? ""}
//           category={player.currentTrack?.category ?? ""}
//           playbackState={player.playbackState}
//         />

//         {/* speaker + knobs row */}
//         <div className="device-mid">
//           <Speaker on={on} playing={playing} />
//           <div className="knobs">
//             <VolumeKnob
//               label="VOLUME"
//               value={player.volume}
//               onChange={player.setVolume}
//               on={on}
//               onTick={() => ui.tick(1600, 0.02, 0.03)}
//             />
//             <StationKnob
//               label="STATION"
//               on={on}
//               onChange={handleStation}
//               onTick={() => ui.tick(1200, 0.02, 0.03)}
//             />
//           </div>
//         </div>

//         {/* control buttons */}
//         <ControlButtons
//           on={on}
//           playing={playing}
//           onToggle={player.toggle}
//           onNext={player.next}
//           onPrev={player.prev}
//           onTick={() => ui.tick(2000, 0.02, 0.03)}
//         />

//         {/* preset buttons */}
//         <PresetButtons
//           presets={presets}
//           active={activeCategory}
//           on={on}
//           onSelect={handlePreset}
//           onTick={() => ui.tick(1400, 0.02, 0.03)}
//         />

//         {/* progress bar */}
//         <div className="progress-bar" aria-hidden="true">
//           <div
//             className="progress-fill"
//             style={{
//               width: player.duration ? `${(player.progress / player.duration) * 100}%` : "0%",
//             }}
//           />
//         </div>
//       </div>

//       {/* below device */}
//       {/* <div className="below-device">
//         <SongFact fact={on ? fact : null} />
//         <MoodSelector moods={moods} active={activeMood} onSelect={handleMood} />
//         <MemoryMessage message={memory} onAsk={askMemory} />
//       </div> */}
//     </div>
//     </>
//   );
// }

// import { useCallback, useEffect, useRef, useState } from "react";
// import { presets } from "@/data/songs";
// import { useMusicPlayer } from "@/hooks/useMusicPlayer";
// import { useUiSounds } from "@/hooks/useUiSounds";
// import Display from "./Display";
// import Speaker from "./Speaker";
// import VolumeKnob from "./VolumeKnob";
// import StationKnob from "./StationKnob";
// import ControlButtons from "./ControlButtons";
// import PowerButton from "./PowerButton";
// import PresetButtons from "./PresetButtons";

// export default function VirtualCarvaan() {
//   const [on, setOn] = useState(false);
//   const [entered, setEntered] = useState(false);
//   const [activeCategory, setActiveCategory] = useState<string | null>(null);
//   const [staticFlash, setStaticFlash] = useState(false);

//   const ui = useUiSounds();
//   const player = useMusicPlayer();

//   const onRef = useRef(on);
//   onRef.current = on;

//   // static burst whenever the current track changes
//   useEffect(() => {
//     if (!onRef.current || !player.currentTrack) return;
//     setStaticFlash(true);
//     ui.staticBurst(0.25);
//     const t = setTimeout(() => setStaticFlash(false), 250);
//     return () => clearTimeout(t);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [player.currentTrack]);

//   // entrance animation
//   useEffect(() => {
//     const t = setTimeout(() => setEntered(true), 80);
//     return () => clearTimeout(t);
//   }, []);

//   const handlePower = useCallback(() => {
//     if (!on) {
//       setOn(true);
//       ui.powerOn();
//       setTimeout(() => {
//         if (activeCategory) {
//           player.loadCategory(activeCategory, true);
//         } else {
//           player.loadDefault(true);
//         }
//       }, 450);
//     } else {
//       setOn(false);
//       ui.powerOff();
//       player.stop();
//     }
//   }, [on, activeCategory, player, ui]);

//   const handlePreset = useCallback(
//     (cat: string) => {
//       setActiveCategory(cat);
//       if (on) player.loadCategory(cat, true);
//     },
//     [on, player]
//   );

//   const handleStation = useCallback(
//     (dir: 1 | -1) => {
//       if (!on) return;
//       if (dir > 0) player.next();
//       else player.prev();
//     },
//     [on, player]
//   );

//   const playing = player.playbackState === "playing";

//   return (
//     <div className="carvaan-page">
//       <div className="bg-glow" aria-hidden="true" />
//       <div className="bg-grain" aria-hidden="true" />

//       <div className={`carvaan-stage ${entered ? "entered" : ""}`}>
//         <div className={`radio-shell ${on ? "on" : "off"} ${staticFlash ? "static" : ""}`}>
//           <div className="radio-body">
//             {/* LEFT: speaker panel */}
//             <div className="speaker-panel">
//               <Speaker on={on} playing={playing} />
//             </div>

//             {/* RIGHT: control panel */}
//             <div className="control-panel">
//               <div className="panel-header">
//                 <span className="brand-plate">VIRTUAL CARVAAN</span>
//                 <div className="power-slot">
//                   <PowerButton on={on} onToggle={handlePower} />
//                 </div>
//               </div>

//               <div className="panel-main">
//                 <div className="display-slot">
//                   <Display
//                     on={on}
//                     playing={playing}
//                     title={player.currentTrack?.title ?? ""}
//                     artist={player.currentTrack?.artist ?? ""}
//                     category={player.currentTrack?.category ?? ""}
//                     playbackState={player.playbackState}
//                   />
//                 </div>
//                 <div className="volume-slot">
//                   <VolumeKnob
//                     label="VOLUME"
//                     value={player.volume}
//                     onChange={player.setVolume}
//                     on={on}
//                     onTick={() => ui.tick(1600, 0.02, 0.03)}
//                   />
//                 </div>
//               </div>

//               <div className="panel-controls">
//                 <ControlButtons
//                   on={on}
//                   playing={playing}
//                   onToggle={player.toggle}
//                   onNext={player.next}
//                   onPrev={player.prev}
//                   onTick={() => ui.tick(2000, 0.02, 0.03)}
//                 />
//               </div>

//               <div className="panel-presets">
//                 <PresetButtons
//                   presets={presets}
//                   active={activeCategory}
//                   on={on}
//                   onSelect={handlePreset}
//                   onTick={() => ui.tick(1400, 0.02, 0.03)}
//                 />
//               </div>

//               <div className="panel-footer">
//                 <div className="progress-bar" aria-hidden="true">
//                   <div
//                     className="progress-fill"
//                     style={{
//                       width: player.duration
//                         ? `${(player.progress / player.duration) * 100}%`
//                         : "0%",
//                     }}
//                   />
//                 </div>
//                 <div className="station-slot">
//                   <StationKnob
//                     label="TUNE"
//                     on={on}
//                     onChange={handleStation}
//                     onTick={() => ui.tick(1200, 0.02, 0.03)}
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

import { useCallback, useEffect, useRef, useState } from "react";
import { presets } from "@/data/songs";
import { useMusicPlayer } from "@/hooks/useMusicPlayer";
import { useUiSounds } from "@/hooks/useUiSounds";
import Display from "./Display";
import Speaker from "./Speaker";
import VolumeKnob from "./VolumeKnob";
import StationKnob from "./StationKnob";
import ControlButtons from "./ControlButtons";
import PowerButton from "./PowerButton";
import PresetButtons from "./PresetButtons";

export default function VirtualCarvaan() {
  const [on, setOn] = useState(false);
  const [entered, setEntered] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [staticFlash, setStaticFlash] = useState(false);

  const ui = useUiSounds();
  const player = useMusicPlayer();

  const onRef = useRef(on);
  onRef.current = on;

  useEffect(() => {
    if (!onRef.current || !player.currentTrack) return;
    setStaticFlash(true);
    ui.staticBurst(0.25);
    const t = setTimeout(() => setStaticFlash(false), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.currentTrack]);

  useEffect(() => {
    const t = setTimeout(() => setEntered(true), 80);
    return () => clearTimeout(t);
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

  const playing = player.playbackState === "playing";

  return (
    <div className="carvaan-page">
      <div className="bg-color-wash" aria-hidden="true" />
      <div className="bg-glow" aria-hidden="true" />
      <div className="bg-beam" aria-hidden="true" />
      <div className="bg-grain" aria-hidden="true" />
      <div className="table-surface" aria-hidden="true" />

      <div className={`carvaan-stage ${entered ? "entered" : ""}`}>
        <div className="hindi-heading">
          <span className="hindi-title">वर्चुअल कारवाँ</span>
        </div>

        <div className={`radio-shell ${on ? "on" : "off"} ${staticFlash ? "static" : ""}`}>
          <div className="radio-body">
            {/* LEFT: speaker panel — full dot grille + cursive wordmark */}
            <div className="speaker-panel">
              <Speaker on={on} playing={playing} />
              <span className="grille-brand">Carvaan</span>
            </div>

            {/* RIGHT: control panel */}
            <div className="control-panel">
              <div className="panel-header">
                <div className="power-slot">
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
                    onChange={handleStation}
                    onTick={() => ui.tick(1200, 0.02, 0.03)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

