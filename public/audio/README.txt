VIRTUAL CARVAAN — AUDIO FILES
==============================

Place your own legally-obtained audio files in THIS folder (/public/audio).

HOW THE LIBRARY WORKS
---------------------
src/data/songs.ts holds 52 catalog entries. Each entry separates
metadata from its audio source:

  { id, title, artist, category, movie, year, audio }

- `audio: "/audio/10.mp3"` → playable today (file exists here).
- `audio: null`            → metadata-only record. It counts in the
  library and its station, but the player skips past it instantly
  and silently, so stations play continuously.

16 entries are playable right now:
  01.mp4 02.mp4 03.mp4 04.mp4 05.mp4 06.mp3 07.mp3 08.mp3
  09.mp3 10.mp3 11.mp3 12.mp3 23.mp3 24.mp3 25.mp3 26.mp3
(.mp4 files carry audio and play fine in the <audio> element.)

HOW TO MAKE MORE SONGS PLAYABLE
-------------------------------
1. Put a legally-obtained file here (any name, e.g. `roop-tera.mp3`).
2. In src/data/songs.ts, set that entry's `audio` to your path
   (e.g. `audio: "/audio/roop-tera.mp3"`).
3. Reload. No UI or player change needed — the station picks it up.

WHAT HAPPENS IF A FILE IS MISSING OR BROKEN?
--------------------------------------------
The player moves to the next playable song in the SAME station
(never jumps to another artist/category). If a whole station has
no playable audio, the display shows NO SIGNAL.

IMPORTANT
---------
Only use audio you have the legal right to play/distribute.
