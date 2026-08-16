import { Power } from "lucide-react";

type Props = {
  on: boolean;
  onToggle: () => void;
};

/** Physical power button with LED indicator. */
export default function PowerButton({ on, onToggle }: Props) {
  return (
    <button
      className={`power-btn ${on ? "on" : ""}`}
      onClick={onToggle}
      aria-pressed={on}
      aria-label={on ? "Turn off Virtual Carvaan" : "Turn on Virtual Carvaan"}
    >
      <span className="power-led" />
      <Power size={18} strokeWidth={2.6} />
    </button>
  );
}
