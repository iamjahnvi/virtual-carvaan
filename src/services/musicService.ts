import type { Track } from "@/types/music";
import { songs as Catalog, type Song } from "@/data/songs";

function toTrack(song: Song): Track {
  return {
    id: song.audio,
    title: song.title,
    artist: song.artist,
    album: "",
    cover: "",
    previewUrl: song.audio,
    duration: 0,
    category: song.category,
    source: "local" as const,
  };
}

export const musicService = {
  async searchByCategory(category: string): Promise<Track[]> {
    return Catalog
      .filter((song) => song.category === category)
      .map(toTrack);
  },

  /** Artiste mode — every song featuring this voice. Matches "Kishore Kumar" inside "Kishore Kumar, Lata …". */
  async searchByArtist(artist: string): Promise<Track[]> {
    const needle = artist.trim().toLowerCase();
    return Catalog
      .filter((song) => song.artist.toLowerCase().includes(needle))
      .map(toTrack);
  },

  /** Specials mode — a mixed tape across several stations. */
  async searchByCategories(categories: string[]): Promise<Track[]> {
    return Catalog
      .filter((song) => categories.includes(song.category))
      .map(toTrack);
  },

  async searchByMood(mood: { categories: string[] }): Promise<Track[]> {
    return Catalog
      .filter((song) => mood.categories.includes(song.category))
      .map(toTrack);
  },

  async searchDefault(): Promise<Track[]> {
    return Catalog.map(toTrack);
  },
};
