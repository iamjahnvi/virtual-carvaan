VIRTUAL CARVAAN — AUDIO FILES
==============================

Place your own legally-obtained audio files in THIS folder (/public/audio).

The app can play music from two sources:
  1. iTunes Search API — 30-second legal previews, used automatically
  2. Your own audio files placed here — optional, takes priority over API tracks

HOW TO USE YOUR OWN MUSIC
------------------------
1. Put your .mp3 files here, named to match the `audio` paths in songs.ts
   (e.g. /audio/01.mp3 -> public/audio/01.mp3).
2. OR edit src/data/songs.ts and change the `audio` paths to your own filenames.
3. Reload the page. Your local files take priority over API tracks for the
   matching category.

WHAT HAPPENS IF A LOCAL FILE IS MISSING?
---------------------------------------
The app falls back to iTunes Search API previews automatically.
If a local file is missing, that track is simply skipped — the player
moves on to the next available track.

IMPORTANT
---------
Only use audio you have the legal right to play/distribute.
The iTunes previews are 30-second clips provided by Apple for legal streaming.
