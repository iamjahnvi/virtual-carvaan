import { useEffect, useState } from "react";

type Props = {
  active: boolean;
  playing: boolean;
};

/** Tiny equalizer inside the display. Bars move when playing, freeze when paused, hide when off. */
export default function Visualizer({ active, playing }: Props) {
  const [bars, setBars] = useState<number[]>(Array(7).fill(0.2));

  useEffect(() => {
    if (!active || !playing) return;
    let raf = 0;
    const tick = () => {
      setBars((prev) => prev.map((_, i) => {
        const base = 0.25 + Math.sin(Date.now() / 220 + i * 0.7) * 0.18;
        const jitter = Math.random() * 0.22;
        return Math.max(0.1, Math.min(1, base + jitter));
      }));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, playing]);

  if (!active) return null;

  return (
    <div className="visualizer" aria-hidden="true">
      {bars.map((h, i) => (
        <span
          key={i}
          className="viz-bar"
          style={{
            height: `${(playing ? h : 0.18) * 100}%`,
            opacity: playing ? 0.9 : 0.4,
            transition: playing ? "height 90ms linear" : "height 200ms ease",
          }}
        />
      ))}
    </div>
  );
}
