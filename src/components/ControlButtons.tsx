import { Pause, Play, SkipBack, SkipForward } from "lucide-react";

type Props = {
  on: boolean;
  playing: boolean;
  onToggle: () => void;
  onNext: () => void;
  onPrev: () => void;
  onTick?: () => void;
};

/** Prev / Play-Pause / Next physical buttons row. */
export default function ControlButtons({ on, playing, onToggle, onNext, onPrev, onTick }: Props) {
  const press = (fn: () => void) => () => {
    if (!on) return;
    onTick?.();
    fn();
  };

  return (
    <div className="control-buttons">
      <button
        className={`ctrl-btn ${on ? "" : "disabled"}`}
        onClick={press(onPrev)}
        disabled={!on}
        aria-label="Previous song"
      >
        <SkipBack size={18} strokeWidth={2.4} />
      </button>
      <button
        className={`ctrl-btn main ${on ? "" : "disabled"}`}
        onClick={press(onToggle)}
        disabled={!on}
        aria-label={playing ? "Pause" : "Play"}
      >
        {playing ? <Pause size={22} strokeWidth={2.4} /> : <Play size={22} strokeWidth={2.4} />}
      </button>
      <button
        className={`ctrl-btn ${on ? "" : "disabled"}`}
        onClick={press(onNext)}
        disabled={!on}
        aria-label="Next song"
      >
        <SkipForward size={18} strokeWidth={2.4} />
      </button>
    </div>
  );
}
