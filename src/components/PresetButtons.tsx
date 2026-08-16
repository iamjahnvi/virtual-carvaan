import type { Preset } from "@/data/songs";

type Props = {
  presets: Preset[];
  active: string | null;
  on: boolean;
  onSelect: (category: string) => void;
  onTick?: () => void;
};

/** Row of physical preset buttons (70s, 80s, KISHORE, ...). Depress on click. */
export default function PresetButtons({ presets, active, on, onSelect, onTick }: Props) {
  return (
    <div className="preset-buttons" role="group" aria-label="Station presets">
      {presets.map((p) => {
        const isActive = active === p.category;
        return (
          <button
            key={p.label}
            className={`preset-btn ${isActive ? "active" : ""} ${on ? "" : "disabled"}`}
            onClick={() => {
              if (!on) return;
              onTick?.();
              onSelect(p.category);
            }}
            disabled={!on}
            aria-pressed={isActive}
          >
            {p.label}
          </button>
        );
      })}
    </div>
  );
}
