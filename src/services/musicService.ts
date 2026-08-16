import type { Track } from "@/types/music";
import { songs as Catalog } from "@/data/songs";

export const musicService = {
  async searchByCategory(category: string): Promise<Track[]> {
    return Catalog
      .filter((song) => song.category === category)
      .map((song) => ({
        id: song.audio,
        title: song.title,
        artist: song.artist,
        album: "",
        cover: "",
        previewUrl: song.audio,
        duration: 0,
        category: song.category,
        source: "local" as const,
      }));
  },

  async searchByMood(mood: { categories: string[] }): Promise<Track[]> {
    return Catalog
      .filter((song) => mood.categories.includes(song.category))
      .map((song) => ({
        id: song.audio,
        title: song.title,
        artist: song.artist,
        album: "",
        cover: "",
        previewUrl: song.audio,
        duration: 0,
        category: song.category,
        source: "local" as const,
      }));
  },

  async searchDefault(): Promise<Track[]> {
    return Catalog.map((song) => ({
      id: song.audio,
      title: song.title,
      artist: song.artist,
      album: "",
      cover: "",
      previewUrl: song.audio,
      duration: 0,
      category: song.category,
      source: "local" as const,
    }));
  },
};