import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  label: string;
  value: number; // 0..1
  onChange: (v: number) => void;
  on?: boolean;
  onTick?: () => void;
  /** Fired on a short press without drag — like pushing a car-radio knob. Works even when off. */
  onPush?: () => void;
  minAngle?: number;
  maxAngle?: number;
  size?: number;
};

/** Physical circular knob. Drag vertically or use wheel to change value. Rotates visually. */
export default function VolumeKnob({
  label, value, onChange, on = true, onTick, onPush,
  minAngle = -135, maxAngle = 135, size = 96,
}: Props) {
  const [dragging, setDragging] = useState(false);
  const [hover, setHover] = useState(false);
  const startY = useRef(0);
  const startVal = useRef(0);
  const lastTick = useRef(0);
  const downAt = useRef({ x: 0, y: 0, t: 0 });

  const angle = minAngle + (maxAngle - minAngle) * value;

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    downAt.current = { x: e.clientX, y: e.clientY, t: Date.now() };
    if (!on) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    startY.current = e.clientY;
    startVal.current = value;
    setDragging(true);
  }, [on, value]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging) return;
    const dy = startY.current - e.clientY;
    const next = Math.max(0, Math.min(1, startVal.current + dy / 180));
    onChange(next);
    const now = Date.now();
    if (now - lastTick.current > 90) {
      onTick?.();
      lastTick.current = now;
    }
  }, [dragging, onChange, onTick]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    setDragging(false);
    try { (e.target as HTMLElement).releasePointerCapture(e.pointerId); } catch { /* noop */ }
    // push, not drag: short press with (almost) no travel
    if (onPush) {
      const d = downAt.current;
      const moved = Math.hypot(e.clientX - d.x, e.clientY - d.y);
      if (moved < 7 && Date.now() - d.t < 500) onPush();
    }
  }, [onPush]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (!on) return;
    e.preventDefault();
    const delta = -e.deltaY / 400;
    const next = Math.max(0, Math.min(1, value + delta));
    onChange(next);
    const now = Date.now();
    if (now - lastTick.current > 90) {
      onTick?.();
      lastTick.current = now;
    }
  }, [on, value, onChange, onTick]);

  // keyboard support
  const handleKey = useCallback((e: React.KeyboardEvent) => {
    if (!on) return;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      onChange(Math.min(1, value + 0.05));
      onTick?.();
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      onChange(Math.max(0, value - 0.05));
      onTick?.();
    }
  }, [on, value, onChange, onTick]);

  useEffect(() => {
    if (!dragging) return;
    const up = () => setDragging(false);
    window.addEventListener("pointerup", up);
    return () => window.removeEventListener("pointerup", up);
  }, [dragging]);

  return (
    <div className="knob-wrap">
      <div
        className={`knob ${on ? "" : "off"} ${dragging ? "dragging" : ""} ${hover ? "hover" : ""}`}
        style={{ width: size, height: size }}
        role="slider"
        tabIndex={on ? 0 : -1}
        aria-label={label}
        aria-valuenow={Math.round(value * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
        onKeyDown={handleKey}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        <div className="knob-body" style={{ transform: `rotate(${angle}deg)` }}>
          <div className="knob-indicator" />
          <div className="knob-grip" />
        </div>
        <div className="knob-ticks">
          {Array.from({ length: 11 }).map((_, i) => {
            const a = minAngle + (maxAngle - minAngle) * (i / 10);
            return <span key={i} className="knob-tick" style={{ transform: `rotate(${a}deg)` }} />;
          })}
        </div>
      </div>
      <span className="knob-label">{label}</span>
    </div>
  );
}
