import type { Mood } from "@/data/songs";

type Props = {
  moods: Mood[];
  active: string | null;
  onSelect: (m: Mood) => void;
};

/** MOODS section underneath the device. */
export default function MoodSelector({ moods, active, onSelect }: Props) {
  return (
    <div className="moods">
      <div className="moods-title">MOODS</div>
      <div className="moods-row">
        {moods.map((m) => (
          <button
            key={m.label}
            className={`mood-chip ${active === m.label ? "active" : ""}`}
            onClick={() => onSelect(m)}
            aria-pressed={active === m.label}
          >
            <span className="mood-emoji">{m.emoji}</span>
            <span className="mood-label">{m.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
