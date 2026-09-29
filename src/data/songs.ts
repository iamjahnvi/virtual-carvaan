export type Song = {
  /** Stable id, e.g. "lag-ja-gale". Used for curation + display keys. */
  id: string;
  title: string;
  artist: string;
  category: string;
  movie?: string;
  year?: number;
  /**
   * Audio source, e.g. "/audio/10.mp3".
   *
   * `null` means "metadata only" — the entry exists in the library
   * (browsable, countable, station-grouped) but no audio file has been
   * placed in `public/audio/` yet. The player skips such entries
   * instantly and silently, so stations keep playing continuously.
   *
   * To make an entry playable, drop a legally-obtained file into
   * `public/audio/` and set this path. No UI or player change needed.
   */
  audio: string | null;
};

/**
 * The Virtual Carvaan library — 52 classic Hindi/Bollywood entries.
 *
 * Every entry has an exact expected audio path (`/audio/01.mp3` …
 * `/audio/52.mp3`, plus 01–05 as `.mp4`). Each path is UNIQUE to its
 * song — no sharing, no substitution, no placeholders.
 *
 * If a file is absent from `public/audio/`, that entry behaves as
 * metadata-only and the player skips past it instantly, so stations
 * keep playing. See `public/audio/README.txt` for the full
 * number → title → filename → status table.
 */
export const songs: Song[] = [
  // ---------------- PLAYABLE TODAY (local files in public/audio/) ----------------
  { id: "lag-ja-gale", title: "Lag Ja Gale", artist: "Lata Mangeshkar", category: "Evergreen", movie: "Woh Kaun Thi?", year: 1964, audio: "/audio/10.mp3" },
  { id: "tere-bina-jiya", title: "Tere Bina Jiya Jaaye Na", artist: "Lata Mangeshkar", category: "70s", movie: "Ghar", year: 1978, audio: "/audio/04.mp4" },
  { id: "dekha-ek-khwab", title: "Dekha Ek Khwab", artist: "Kishore Kumar, Lata Mangeshkar", category: "Duets", movie: "Silsila", year: 1981, audio: "/audio/11.mp3" },
  { id: "khaike-paan", title: "Khaike Paan Banaraswala", artist: "Kishore Kumar", category: "70s", movie: "Don", year: 1978, audio: "/audio/01.mp4" },
  { id: "yeh-shaam", title: "Yeh Shaam Mastani", artist: "Kishore Kumar", category: "70s", movie: "Kati Patang", year: 1971, audio: "/audio/02.mp4" },
  { id: "neele-ambar", title: "Neele Neele Ambar Par", artist: "Kishore Kumar", category: "80s", movie: "Kalakar", year: 1983, audio: "/audio/06.mp3" },
  { id: "mere-sapno", title: "Mere Sapno Ki Rani", artist: "Kishore Kumar", category: "Evergreen", movie: "Aradhana", year: 1969, audio: "/audio/26.mp3" },
  { id: "dum-maro-dum", title: "Dum Maro Dum", artist: "Asha Bhosle", category: "70s", movie: "Hare Rama Hare Krishna", year: 1971, audio: "/audio/03.mp4" },
  { id: "chura-liya-duet", title: "Chura Liya Hai Tumne Jo Dil Ko", artist: "Asha Bhosle, Mohammed Rafi", category: "Duets", movie: "Yaadon Ki Baaraat", year: 1973, audio: "/audio/12.mp3" },
  { id: "jumma-chumma", title: "Jumma Chumma De De", artist: "Kavita Krishnamurthy, Sudesh Bhosle", category: "90s", movie: "Hum", year: 1991, audio: "/audio/05.mp4" },
  { id: "pehla-nasha", title: "Pehla Nasha", artist: "Udit Narayan", category: "90s", movie: "Jo Jeeta Wohi Sikandar", year: 1992, audio: "/audio/07.mp3" },
  { id: "chaiyya", title: "Chaiyya Chaiyya", artist: "Sukhwinder Singh", category: "90s", movie: "Dil Se", year: 1998, audio: "/audio/08.mp3" },
  { id: "tujhe-dekha", title: "Tujhe Dekha Toh", artist: "Kumar Sanu", category: "90s", movie: "Dilwale Dulhania Le Jayenge", year: 1995, audio: "/audio/09.mp3" },
  { id: "mehbooba", title: "Mehbooba O Mehbooba", artist: "R. D. Burman", category: "70s", movie: "Sholay", year: 1975, audio: "/audio/23.mp3" },
  { id: "barsaat-mein", title: "Barsaat Mein Humse Mile Tum", artist: "Manna Dey, Lata Mangeshkar", category: "Rain", movie: "Barsaat", year: 1949, audio: "/audio/24.mp3" },
  { id: "barso-re", title: "Barso Re Megha", artist: "Shreya Ghoshal", category: "Rain", movie: "Guru", year: 2007, audio: "/audio/25.mp3" },

  // ---------------- LATA MANGESHKAR (metadata — add file to play) ----------------
  { id: "ajeeb-dastan", title: "Ajeeb Dastan Hai Yeh", artist: "Lata Mangeshkar", category: "Evergreen", movie: "Dil Apna Aur Preet Parai", year: 1960, audio: "/audio/13.mp3" },
  { id: "pyar-kiya", title: "Pyar Kiya To Darna Kya", artist: "Lata Mangeshkar", category: "Evergreen", movie: "Mughal-e-Azam", year: 1960, audio: "/audio/14.mp3" },
  { id: "ae-mere-watan", title: "Ae Mere Watan Ke Logon", artist: "Lata Mangeshkar", category: "Evergreen", year: 1963, audio: "/audio/15.mp3" },
  { id: "didi-tera", title: "Didi Tera Devar Deewana", artist: "Lata Mangeshkar", category: "90s", movie: "Hum Aapke Hain Koun", year: 1994, audio: "/audio/16.mp3" },
  { id: "tere-bina-zindagi", title: "Tere Bina Zindagi Se", artist: "Kishore Kumar, Lata Mangeshkar", category: "Duets", movie: "Aandhi", year: 1975, audio: "/audio/17.mp3" },
  { id: "tujhse-naraz", title: "Tujhse Naraz Nahin Zindagi", artist: "Lata Mangeshkar", category: "Sad", movie: "Masoom", year: 1982, audio: "/audio/18.mp3" },

  // ---------------- KISHORE KUMAR ----------------
  { id: "roop-tera", title: "Roop Tera Mastana", artist: "Kishore Kumar", category: "Evergreen", movie: "Aradhana", year: 1969, audio: "/audio/19.mp3" },
  { id: "pal-pal-dil", title: "Pal Pal Dil Ke Paas", artist: "Kishore Kumar", category: "Romance", movie: "Blackmail", year: 1973, audio: "/audio/20.mp3" },
  { id: "o-mere-dil", title: "O Mere Dil Ke Chain", artist: "Kishore Kumar", category: "Romance", movie: "Mere Jeevan Saathi", year: 1972, audio: "/audio/21.mp3" },
  { id: "chingari", title: "Chingari Koi Bhadke", artist: "Kishore Kumar", category: "Sad", movie: "Amar Prem", year: 1972, audio: "/audio/22.mp3" },
  { id: "yeh-dosti", title: "Yeh Dosti Hum Nahin Todenge", artist: "Kishore Kumar, Manna Dey", category: "Duets", movie: "Sholay", year: 1975, audio: "/audio/27.mp3" },
  { id: "manzilen", title: "Manzilen Apni Jagah Hain", artist: "Kishore Kumar", category: "Romance", movie: "Sharabi", year: 1984, audio: "/audio/28.mp3" },

  // ---------------- MOHAMMED RAFI ----------------
  { id: "chaudhvin", title: "Chaudhvin Ka Chand Ho", artist: "Mohammed Rafi", category: "Evergreen", movie: "Chaudhvin Ka Chand", year: 1960, audio: "/audio/29.mp3" },
  { id: "baharon", title: "Baharon Phool Barsao", artist: "Mohammed Rafi", category: "Romance", movie: "Suraj", year: 1966, audio: "/audio/30.mp3" },
  { id: "kya-hua", title: "Kya Hua Tera Wada", artist: "Mohammed Rafi", category: "Sad", movie: "Hum Kisise Kum Naheen", year: 1977, audio: "/audio/31.mp3" },
  { id: "pardah", title: "Pardah Hai Pardah", artist: "Mohammed Rafi", category: "Retro", movie: "Amar Akbar Anthony", year: 1977, audio: "/audio/32.mp3" },
  { id: "aaj-mausam", title: "Aaj Mausam Bada Beimaan Hai", artist: "Mohammed Rafi", category: "Romance", movie: "Loafer", year: 1973, audio: "/audio/33.mp3" },
  { id: "abhi-na-jao", title: "Abhi Na Jao Chhod Kar", artist: "Mohammed Rafi, Asha Bhosle", category: "Duets", movie: "Hum Dono", year: 1961, audio: "/audio/34.mp3" },
  { id: "likhe-jo", title: "Likhe Jo Khat Tujhe", artist: "Mohammed Rafi", category: "Evergreen", movie: "Kanyadaan", year: 1968, audio: "/audio/35.mp3" },

  // ---------------- ASHA BHOSLE ----------------
  { id: "piya-tu", title: "Piya Tu Ab To Aaja", artist: "Asha Bhosle", category: "Retro", movie: "Caravan", year: 1971, audio: "/audio/36.mp3" },
  { id: "aaiye-meherban", title: "Aaiye Meherban", artist: "Asha Bhosle", category: "Evergreen", movie: "Howrah Bridge", year: 1958, audio: "/audio/37.mp3" },
  { id: "aaja-aaja", title: "Aaja Aaja Main Hoon Pyar Tera", artist: "Asha Bhosle", category: "Retro", movie: "Teesri Manzil", year: 1966, audio: "/audio/38.mp3" },

  // ---------------- MUKESH ----------------
  { id: "kabhi-kabhie", title: "Kabhi Kabhie Mere Dil Mein", artist: "Mukesh", category: "Romance", movie: "Kabhie Kabhie", year: 1976, audio: "/audio/39.mp3" },
  { id: "jeena-yahan", title: "Jeena Yahan Marna Yahan", artist: "Mukesh", category: "Sad", movie: "Mera Naam Joker", year: 1970, audio: "/audio/40.mp3" },
  { id: "mera-joota", title: "Mera Joota Hai Japani", artist: "Mukesh", category: "Evergreen", movie: "Shree 420", year: 1955, audio: "/audio/41.mp3" },
  { id: "dost-dost", title: "Dost Dost Na Raha", artist: "Mukesh", category: "Sad", movie: "Sangam", year: 1964, audio: "/audio/42.mp3" },
  { id: "kahin-door", title: "Kahin Door Jab Din Dhal Jaye", artist: "Mukesh", category: "Evergreen", movie: "Anand", year: 1971, audio: "/audio/43.mp3" },

  // ---------------- JAGJIT SINGH ----------------
  { id: "hoshwalon", title: "Hoshwalon Ko Khabar Kya", artist: "Jagjit Singh", category: "Ghazals", movie: "Sarfarosh", year: 1999, audio: "/audio/44.mp3" },
  { id: "tum-itna", title: "Tum Itna Jo Muskura Rahe Ho", artist: "Jagjit Singh", category: "Ghazals", movie: "Arth", year: 1982, audio: "/audio/45.mp3" },
  { id: "hothon-se", title: "Hothon Se Chhoo Lo Tum", artist: "Jagjit Singh", category: "Ghazals", movie: "Prem Geet", year: 1981, audio: "/audio/46.mp3" },
  { id: "tumko-dekha", title: "Tumko Dekha To Yeh Khayal Aaya", artist: "Jagjit Singh, Chitra Singh", category: "Ghazals", movie: "Saath Saath", year: 1982, audio: "/audio/47.mp3" },
  { id: "jhuki-jhuki", title: "Jhuki Jhuki Si Nazar", artist: "Jagjit Singh", category: "Sad", movie: "Arth", year: 1982, audio: "/audio/48.mp3" },

  // ---------------- MORE VOICES ----------------
  { id: "ae-mere-pyare", title: "Ae Mere Pyare Watan", artist: "Manna Dey", category: "Evergreen", movie: "Kabuliwala", year: 1961, audio: "/audio/49.mp3" },
  { id: "tip-tip", title: "Tip Tip Barsa Paani", artist: "Udit Narayan, Alka Yagnik", category: "90s", movie: "Mohra", year: 1994, audio: "/audio/50.mp3" },
  { id: "ek-ladki", title: "Ek Ladki Ko Dekha", artist: "Kumar Sanu", category: "Romance", movie: "1942: A Love Story", year: 1994, audio: "/audio/51.mp3" },
  { id: "pal-pal-har-pal", title: "Pal Pal Har Pal", artist: "Shreya Ghoshal", category: "Romance", movie: "Lage Raho Munna Bhai", year: 2006, audio: "/audio/52.mp3" },
];

/** Artist stations on the ARTISTES key — every station holds multiple songs. */
export const ARTIST_STATIONS: string[] = [
  "Lata Mangeshkar",
  "Kishore Kumar",
  "Mohammed Rafi",
  "Asha Bhosle",
  "Mukesh",
  "Jagjit Singh",
];

export type SpecialStation =
  | { label: string; kind: "favourites" }
  | { label: string; kind: "category"; category: string };

/** Curated stations on the SPECIALS key — small, focused set. */
export const SPECIAL_STATIONS: SpecialStation[] = [
  { label: "Favourites", kind: "favourites" },
  { label: "Romance", kind: "category", category: "Romance" },
  { label: "Ghazals", kind: "category", category: "Ghazals" },
];

export type GeetmalaStation = { label: string; category: string };

/** Geetmala countdown volumes on the GEETMALA key. */
export const GEETMALA_STATIONS: GeetmalaStation[] = [
  { label: "Geetmala · Evergreen", category: "Evergreen" },
  { label: "Geetmala · 70s", category: "70s" },
  { label: "Geetmala · 90s", category: "90s" },
];

/**
 * Our curated Virtual Carvaan favourites — signature songs of the collection.
 * (A house selection, not an objective ranking.)
 */
export const FAVOURITE_IDS: string[] = [
  "lag-ja-gale",
  "mere-sapno",
  "chaiyya",
  "chura-liya-duet",
  "kabhi-kabhie",
  "hoshwalon",
  "pyar-kiya",
  "kya-hua",
];

/* ------------------------------------------------------------------ */
/* Legacy exports kept for older (currently unused) components.        */
/* ------------------------------------------------------------------ */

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
