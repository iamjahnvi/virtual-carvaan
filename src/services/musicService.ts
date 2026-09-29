import type { Track } from "@/types/music";
import { songs as Catalog, FAVOURITE_IDS, type Song } from "@/data/songs";

function toTrack(song: Song): Track {
  return {
    id: song.id,
    title: song.title,
    artist: song.artist,
    album: song.movie ?? "",
    cover: "",
    previewUrl: song.audio ?? "",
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

  /** Curated favourites queue — our house selection, in shelf order. */
  async searchFavourites(): Promise<Track[]> {
    const order = new Map(FAVOURITE_IDS.map((id, i) => [id, i]));
    return Catalog
      .filter((song) => order.has(song.id))
      .sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0))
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
