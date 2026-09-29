type Props = {
  playing: boolean;
  on: boolean;
  cols?: number;
  rows?: number;
};

/**
 * Speaker grille — a dense field of tiny perforations with depth.
 * Subtly vibrates while music plays. Pure CSS, no behaviour change.
 */
export default function Speaker({ playing, on, cols = 30, rows = 15 }: Props) {
  const total = cols * rows;
  const dots = Array.from({ length: total }, (_, i) => i);
  return (
    <div className={`speaker ${on ? "on" : ""} ${playing ? "vibrating" : ""}`} aria-hidden="true">
      <div className="speaker-ring">
        <div
          className="speaker-grille"
          style={{
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gridTemplateRows: `repeat(${rows}, 1fr)`,
          }}
        >
          {dots.map((i) => {
            const row = Math.floor(i / cols);
            const col = i % cols;
            const delay = ((row + col) % 10) * 0.05;
            return (
              <span
                key={i}
                className="speaker-dot"
                style={{ animationDelay: `${delay}s` }}
              />
            );
          })}
        </div>
        <div className="speaker-center" />
      </div>
    </div>
  );
}
