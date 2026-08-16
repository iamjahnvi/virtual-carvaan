export type Song = {
  title: string;
  artist: string;
  category: string;
  audio: string;
};

/**
 * Song library for Virtual Carvaan.
 *
 * `audio` paths point to files in /public/audio.
 * Drop your own legally-obtained audio files into `public/audio/`
 * (see public/audio/README.txt for the expected filenames) and they
 * will play automatically. If a file is missing the UI keeps working
 * gracefully — the song simply won't make sound.
 */
export const songs: Song[] = [
  // 70s
  { title: "Khaike Paan Banaraswala", artist: "Kishore Kumar", category: "70s", audio: "/audio/01.mp3" },

  { title: "Yeh Shaam Mastani", artist: "Kishore Kumar", category: "70s", audio: "/audio/02.mp3" },

  { title: "Dum Maro Dum", artist: "Asha Bhosle", category: "70s", audio: "/audio/03.mp3" },

  { title: "Chura Liya Hai Tumne Jo Dil Ko", artist: "Zeenat Aman,Vijay Arora", category: "70s", audio: "/audio/12.mp3" },

  { title: "Mere Sapno Ki Rani Kab Aayegi Tu ", artist: "Kishore Kumar", category: "70s", audio: "/audio/26.mp3" },

  // 80s
  { title: "Tere Bina Jiya Jaaye Na", artist: "Lata Mangeshkar", category: "80s", audio: "/audio/04.mp3" },

  { title: "Jumma Chumma De De", artist: "Kavita Krishnamurthy, Sudesh Bhosle", category: "80s", audio: "/audio/05.mp3" },

  { title: "Neele Neele Ambar Par", artist: "Kishore Kumar", category: "80s", audio: "/audio/06.mp3" },

  // 90s
  { title: "Pehla Nasha", artist: "Udit Narayan", category: "90s", audio: "/audio/07.mp3" },

  { title: "Chaiyya Chaiyya", artist: "Sukhwinder Singh", category: "90s", audio: "/audio/08.mp3" },

  { title: "Tujhe Dekha Toh", artist: "Kumar Sanu", category: "90s", audio: "/audio/09.mp3" },

  // Romance
  { title: "Lag Ja Gale", artist: "Lata Mangeshkar", category: "Romance", audio: "/audio/10.mp3" },

  { title: "Dekha Ek Khwab", artist: "Kishore Kumar, Lata Mangeshkar, Shiv-Hari", category: "Romance", audio: "/audio/11.mp3" },

  { title: "Chura Liya Hai Tumne", artist: "Mohammed Rafi", category: "Romance", audio: "/audio/12.mp3" },



  // // Kishore
  // { title: "Roop Tera Mastana", artist: "Kishore Kumar", category: "Kishore", audio: "/audio/13.mp3" },
  // { title: "Mere Sapno Ki Rani", artist: "Kishore Kumar", category: "Kishore", audio: "/audio/14.mp3" },
  // { title: "Pal Pal Dil Ke Paas", artist: "Kishore Kumar", category: "Kishore", audio: "/audio/15.mp3" },

  // // Lata
  // { title: "Ae Mere Watan Ke Logon", artist: "Lata Mangeshkar", category: "Lata", audio: "/audio/16.mp3" },
  // { title: "Luka Chuppi", artist: "Lata Mangeshkar", category: "Lata", audio: "/audio/17.mp3" },
  // { title: "Bindiya Chamkegi", artist: "Lata Mangeshkar", category: "Lata", audio: "/audio/18.mp3" },

  // // RD (R. D. Burman)
  // { title: "Mehbooba Mehbooba", artist: "R. D. Burman", category: "RD", audio: "/audio/19.mp3" },
  // { title: "Chura Liya Hai Tumne", artist: "R. D. Burman", category: "RD", audio: "/audio/20.mp3" },
  // { title: "Dekha Na Haye Re", artist: "R. D. Burman", category: "RD", audio: "/audio/21.mp3" },

  // Travel

  { title: "Mere Sapno Ki Rani Kab Aayegi Tu ", artist: "Kishore Kumar", category: "70s", audio: "/audio/26.mp3" },

  { title: "Chaiyya Chaiyya", artist: "Sukhwinder Singh", category: "Travel", audio: "/audio/08.mp3" },

  { title: "Mehbooba Oh Mehbooba", artist: "RD Burman", category: "Travel", audio: "/audio/23.mp3" },


  // Rain

  { title: "Barsaat Mein Humse Mile Tum", artist: "Manna Dey,Lata Mangeshkar", category: "Rain", audio: "/audio/24.mp3" },

  { title: "Barso Re Megha", artist: "Shreya Ghoshal", category: "Rain", audio: "/audio/25.mp3" },
];

export type Preset = { label: string; category: string };

export const presets: Preset[] = [
  { label: "70s", category: "70s" },
  { label: "80s", category: "80s" },
  { label: "90s", category: "90s" },
  { label: "ROMANCE", category: "Romance" },
  { label: "RAIN", category: "Rain" },
  { label: "TRAVEL", category: "Travel" },
];

type Mood = {
  label: string;
  emoji: string;
  categories: string[];
  atmosphere: "default" | "rain" | "train" | "night" | "drive" | "yaadein";
};

export const categorySearchMap: Record<string, { term: string; attribute?: string }> = {
  "70s": { term: "bollywood 70s hindi hits" },
  "80s": { term: "bollywood 80s hindi hits" },
  "90s": { term: "bollywood 90s hindi hits" },
  Romance: { term: "hindi romantic songs" },
  Kishore: { term: "Kishore Kumar", attribute: "artistTerm" },
  Lata: { term: "Lata Mangeshkar", attribute: "artistTerm" },
  RD: { term: "R D Burman", attribute: "artistTerm" },
  Travel: { term: "hindi travel songs" },
  Rain: { term: "hindi monsoon rain songs" },
};


export const moodSearchMap: Record<string, string> = {
  "Chai & Kishore": "Kishore Kumar hits",
  Baarish: "hindi monsoon rain songs",
  "Train Journey": "hindi travel songs",
  "Late Night": "hindi romantic songs",
  "Long Drive": "hindi road trip songs",
  "Purani Yaadein": "bollywood old classics hindi",
};

/** Default search when no preset or mood is selected. */
export const defaultSearch = {
  term: "bollywood hindi hits",
  attribute: undefined as string | undefined,
};

export const moods: Mood[] = [
  { label: "Chai & Kishore", emoji: "☕", categories: ["Kishore"], atmosphere: "default" },
  { label: "Baarish", emoji: "🌧️", categories: ["Rain"], atmosphere: "rain" },
  { label: "Train Journey", emoji: "🚂", categories: ["Travel"], atmosphere: "train" },
  { label: "Late Night", emoji: "🌃", categories: ["Romance"], atmosphere: "night" },
  { label: "Long Drive", emoji: "🛣️", categories: ["Travel", "70s"], atmosphere: "drive" },
  { label: "Purani Yaadein", emoji: "❤️", categories: ["70s", "80s", "Kishore", "Lata"], atmosphere: "yaadein" },
];
