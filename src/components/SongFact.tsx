type Props = {
  fact: string | null;
};

/** "DID YOU KNOW?" trivia strip. Hides entirely when no fact is available. */
export default function SongFact({ fact }: Props) {
  if (!fact) return null;
  return (
    <div className="song-fact" aria-live="polite">
      <span className="fact-label">DID YOU KNOW?</span>
      <span className="fact-text">{fact}</span>
    </div>
  );
}
