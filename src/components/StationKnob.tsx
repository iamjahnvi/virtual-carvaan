import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  label: string;
  on?: boolean;
  onChange: (direction: 1 | -1) => void;
  onTick?: () => void;
  size?: number;
};

/**
 * Station knob — rotating it changes songs.
 * Drag vertically (up = next, down = prev) or use wheel.
 * Each notch fires onChange(+1/-1) so the parent can switch songs.
 */
export default function StationKnob({
  label, on = true, onChange, onTick, size = 96,
}: Props) {
  const [dragging, setDragging] = useState(false);
  const [hover, setHover] = useState(false);
  const [angle, setAngle] = useState(0);
  const startY = useRef(0);
  const startAngle = useRef(0);
  const dragAccum = useRef(0);
  const lastTick = useRef(0);

  const fireNotch = useCallback((dir: 1 | -1) => {
    const now = Date.now();
    if (now - lastTick.current < 120) return;
    onChange(dir);
    onTick?.();
    lastTick.current = now;
  }, [onChange, onTick]);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (!on) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    startY.current = e.clientY;
    startAngle.current = angle;
    dragAccum.current = 0;
    setDragging(true);
  }, [on, angle]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging) return;
    const dy = startY.current - e.clientY;
    setAngle(startAngle.current + dy * 1.6);
    const delta = dy - dragAccum.current;
    dragAccum.current = dy;
    const threshold = 40;
    if (Math.abs(delta) >= threshold) {
      fireNotch(delta > 0 ? 1 : -1);
    }
  }, [dragging, fireNotch]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    setDragging(false);
    try { (e.target as HTMLElement).releasePointerCapture(e.pointerId); } catch { /* noop */ }
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (!on) return;
    e.preventDefault();
    setAngle((a) => a - e.deltaY * 0.4);
    fireNotch(e.deltaY < 0 ? 1 : -1);
  }, [on, fireNotch]);

  const handleKey = useCallback((e: React.KeyboardEvent) => {
    if (!on) return;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      setAngle((a) => a + 40);
      fireNotch(1);
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      setAngle((a) => a - 40);
      fireNotch(-1);
    }
  }, [on, fireNotch]);

  useEffect(() => {
    if (!dragging) return;
    const up = () => setDragging(false);
    window.addEventListener("pointerup", up);
    return () => window.removeEventListener("pointerup", up);
  }, [dragging]);

  return (
    <div className="knob-wrap">
      <div
        className={`knob station ${on ? "" : "off"} ${dragging ? "dragging" : ""} ${hover ? "hover" : ""}`}
        style={{ width: size, height: size }}
        role="slider"
        tabIndex={on ? 0 : -1}
        aria-label={label}
        aria-valuenow={0}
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
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 11) * 320 - 160;
            return <span key={i} className="knob-tick" style={{ transform: `rotate(${a}deg)` }} />;
          })}
        </div>
      </div>
      <span className="knob-label">{label}</span>
    </div>
  );
}
