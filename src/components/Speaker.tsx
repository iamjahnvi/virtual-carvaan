type Props = {
  playing: boolean;
  on: boolean;
};

/** CSS speaker grille with many small dots. Subtly vibrates when playing. */
export default function Speaker({ playing, on }: Props) {
  const dots = Array.from({ length: 14 * 7 }, (_, i) => i);
  return (
    <div className={`speaker ${on ? "on" : ""} ${playing ? "vibrating" : ""}`} aria-hidden="true">
      <div className="speaker-ring">
        <div className="speaker-grille">
          {dots.map((i) => {
            const row = Math.floor(i / 14);
            const col = i % 14;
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
