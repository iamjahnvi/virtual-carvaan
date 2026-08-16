import { useEffect, useRef, useState } from "react";
import Visualizer from "./Visualizer";
import type { PlaybackState } from "@/types/music";

type Props = {
  on: boolean;
  playing: boolean;
  title: string;
  artist: string;
  category: string;
  playbackState: PlaybackState;
};

/** Vintage LCD display: scrolling song title, artist, status, visualizer, time. */
export default function Display({ on, playing, title, artist, category, playbackState }: Props) {
  const [scrollX, setScrollX] = useState(0);
  const titleRef = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);

  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    setOverflow(el.scrollWidth > el.clientWidth + 2);
  }, [title, on]);

  useEffect(() => {
    if (!on || !overflow) {
      setScrollX(0);
      return;
    }
    let raf = 0;
    let x = 0;
    let dir = -1;
    const step = () => {
      const el = titleRef.current;
      if (!el) { raf = requestAnimationFrame(step); return; }
      const max = el.scrollWidth - el.clientWidth;
      x += dir * 0.4;
      if (x <= -max) { x = -max; dir = 1; }
      if (x >= 0) { x = 0; dir = -1; }
      setScrollX(x);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [on, overflow, title]);

  const statusText = !on
    ? ""
    : playbackState === "no-signal"
      ? "NO SIGNAL"
      : playbackState === "loading"
        ? "TUNING..."
        : playbackState === "error"
          ? "SIGNAL LOST"
          : playbackState === "playing"
            ? "PLAYING"
            : playbackState === "paused"
              ? "PAUSED"
              : "";

  const showTrackInfo =
    on &&
    (playbackState === "playing" ||
      playbackState === "paused" ||
      playbackState === "loading");

  return (
    <div className={`display ${on ? "on" : ""}`} role="status" aria-live="polite">
      <div className="display-glow" />
      <div className="display-content">
        <div className="display-top">
          <span className="display-label">CURRENTLY PLAYING</span>
          <span className={`display-status ${playing ? "live" : ""}`}>
            <span className="status-dot" />
            {statusText}
          </span>
        </div>

        <div className="display-title-wrap">
          <div
            ref={titleRef}
            className="display-title"
            style={{ transform: `translateX(${scrollX}px)` }}
          >
            {showTrackInfo ? title : ""}
          </div>
        </div>

        <div className="display-artist">{showTrackInfo ? artist : ""}</div>

        <div className="display-bottom">
          <Visualizer active={on} playing={playing} />
          <div className="display-meta">
            {on && showTrackInfo && (
              <span className="display-cat">{category}</span>
            )}
          </div>
        </div>
      </div>
      <div className="display-scanlines" />
    </div>
  );
}
