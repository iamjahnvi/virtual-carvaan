export type Fact = {
  match: { title?: string; artist?: string; category?: string };
  text: string;
};

/**
 * Song/artist/era trivia shown in the "DID YOU KNOW?" strip.
 * `match` is matched loosely against the currently playing song.
 * If nothing matches, the component simply hides itself.
 */
export const facts: Fact[] = [
  {
    match: { artist: "Kishore Kumar" },
    text: "Kishore Kumar never had formal classical training, yet he became Hindi cinema's most versatile playback voice.",
  },
  {
    match: { artist: "Lata Mangeshkar" },
    text: "Lata Mangeshkar's voice featured in over 5,000 songs across more than a thousand films.",
  },
  {
    match: { artist: "R. D. Burman" },
    text: "R. D. Burman introduced everyday sounds — bottles, cups, combs — as instruments in his compositions.",
  },
  {
    match: { artist: "Mohammed Rafi" },
    text: "Mohammed Rafi recorded across multiple languages and was known for modulating his voice to match each actor.",
  },
  {
    match: { artist: "Asha Bhosle" },
    text: "Asha Bhosle sang across genres from cabaret to bhajans, a range few playback singers matched.",
  },
  {
    match: { artist: "Udit Narayan" },
    text: "Udit Narayan became the defining romantic voice of the 90s after 'Pehla Nasha'.",
  },
  {
    match: { artist: "Sukhwinder Singh" },
    text: "'Chaiyya Chaiyya' was recorded with the singers performing on top of a moving train.",
  },
  {
    match: { title: "Khaike Paan Banaraswala" },
    text: "'Khaike Paan Banaraswala' was originally written for a Bengali film before being adapted for Don.",
  },
  {
    match: { title: "Lag Ja Gale" },
    text: "'Lag Ja Gale' is one of the most covered songs in the history of Hindi film music.",
  },
  {
    match: { title: "Pehla Nasha" },
    text: "'Pehla Nasha' became an anthem for first love and is still played at school farewells.",
  },
  {
    match: { category: "Rain" },
    text: "Monsoon songs have been a beloved sub-genre of Hindi film music since the 1950s.",
  },
  {
    match: { category: "Travel" },
    text: "Travel songs in Hindi cinema often featured a moving train, a jeep, or a winding hill road.",
  },
];

export function findFact(song: { title: string; artist: string; category: string }): string | null {
  for (const f of facts) {
    if (f.match.title && f.match.title !== song.title) continue;
    if (f.match.artist && f.match.artist !== song.artist) continue;
    if (f.match.category && f.match.category !== song.category) continue;
    return f.text;
  }
  return null;
}
