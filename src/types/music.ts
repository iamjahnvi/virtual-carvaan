export type Track = {
  id: string;
  title: string;
  artist: string;
  album: string;
  cover: string;
  previewUrl: string;
  duration: number;
  category: string;

  source : "local"
};

export type PlaybackState =
  | "idle"
  | "loading"
  | "playing"
  | "paused"
  | "error"
  | "no-signal";
