import { useMemo } from "react";

type Atmosphere = "default" | "rain" | "train" | "night" | "drive" | "yaadein";

type Props = {
  atmosphere: Atmosphere;
  on: boolean;
};

/** Dark warm room: grain, ambient glow, dust particles, vignette, time greeting. */
export default function AmbientBackground({ atmosphere, on }: Props) {
  const dust = useMemo(
    () => Array.from({ length: 18 }, () => ({
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 12,
      dur: 14 + Math.random() * 16,
      size: 1 + Math.random() * 2.5,
    })),
    []
  );

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 5) return "GOOD NIGHT";
    if (h < 12) return "GOOD MORNING";
    if (h < 17) return "GOOD AFTERNOON";
    if (h < 21) return "GOOD EVENING";
    return "GOOD NIGHT";
  }, []);

  const time = useMemo(() => {
    const d = new Date();
    let h = d.getHours();
    const m = d.getMinutes();
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${h}:${m.toString().padStart(2, "0")} ${ampm}`;
  }, []);

  return (
    <div className={`ambient ${atmosphere} ${on ? "on" : ""}`} aria-hidden="true">
      <div className="ambient-glow" />
      <div className="ambient-vignette" />
      <div className="ambient-grain" />
      <div className="ambient-dust">
        {dust.map((p, i) => (
          <span
            key={i}
            className="dust-particle"
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: p.size,
              height: p.size,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.dur}s`,
            }}
          />
        ))}
      </div>
      {atmosphere === "rain" && <div className="rain-layer" />}
      {atmosphere === "train" && <div className="train-streak" />}
      <div className="ambient-text">
        <span>{time}</span>
        <span>·</span>
        <span>{greeting}</span>
      </div>
    </div>
  );
}
