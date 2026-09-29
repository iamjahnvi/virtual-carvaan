/**
 * Virtual Carvaan — library validation gate.
 *
 * Usage: npm run validate:library
 *
 * Reads src/data/songs.ts (as text — no build needed) and reports:
 *   - total entries (must be 52)
 *   - how many audio paths resolve to a real, non-empty, UNIQUE file
 *   - missing / broken / duplicated mappings
 *   - playable coverage per station (ARTISTES / SPECIALS / GEETMALA)
 *
 * Exit code is 0 ONLY when the library is complete:
 *   52/52 PLAYABLE, 0 MISSING, 0 BROKEN PATHS
 * Anything else exits 1. Do not claim completion until this passes.
 */
import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const songsPath = join(root, "src", "data", "songs.ts");
const audioDir = join(root, "public", "audio");

const src = readFileSync(songsPath, "utf-8");

/* Each song is one line: { id: "...", ... audio: "..." | null } */
const entryRe = /\{\s*id:\s*"([^"]+)"\s*,\s*title:\s*"([^"]+)"\s*,\s*artist:\s*"([^"]+)"\s*,\s*category:\s*"([^"]+)"[^}]*?audio:\s*(null|"([^"]+)")\s*\}/g;

const entries = [];
let m;
while ((m = entryRe.exec(src)) !== null) {
  entries.push({
    id: m[1],
    title: m[2],
    artist: m[3],
    category: m[4],
    audio: m[6] ?? null, // null = metadata-only
  });
}

const artistStations = ["Lata Mangeshkar", "Kishore Kumar", "Mohammed Rafi", "Asha Bhosle", "Mukesh", "Jagjit Singh"];
const favourites = ["lag-ja-gale", "mere-sapno", "chaiyya", "chura-liya-duet", "kabhi-kabhie", "hoshwalon", "pyar-kiya", "kya-hua"];

const errors = [];
const missing = [];
const seenPaths = new Map(); // path -> song id (uniqueness: one file per song)
const brokenPaths = [];

const fileOnDisk = (audioPath) => {
  const rel = audioPath.replace(/^\/audio\//, "");
  const full = join(audioDir, rel);
  if (!existsSync(full)) return { ok: false, reason: "file absent" };
  try {
    const st = statSync(full);
    if (!st.isFile()) return { ok: false, reason: "not a file" };
    if (st.size === 0) return { ok: false, reason: "0 bytes (placeholder)" };
  } catch {
    return { ok: false, reason: "unreadable" };
  }
  return { ok: true };
};

let playable = 0;
for (const e of entries) {
  if (!e.audio) {
    missing.push(`${e.id} has no mapped audio path`);
    continue;
  }
  if (seenPaths.has(e.audio)) {
    brokenPaths.push(`${e.id} reuses ${e.audio} (already claimed by ${seenPaths.get(e.audio)})`);
    continue;
  }
  seenPaths.set(e.audio, e.id);
  const check = fileOnDisk(e.audio);
  if (!check.ok) {
    if (check.reason === "file absent") missing.push(`${e.id} -> ${e.audio}`);
    else brokenPaths.push(`${e.id} -> ${e.audio}: ${check.reason}`);
    continue;
  }
  playable++;
}

/* Station coverage: does each station have >=1 playable song? */
const isPlayable = (e) => !!e.audio && seenPaths.get(e.audio) === e.id && fileOnDisk(e.audio).ok;
const stationReport = [];
for (const a of artistStations) {
  const n = entries.filter((e) => e.artist.toLowerCase().includes(a.toLowerCase()) && isPlayable(e)).length;
  stationReport.push(`  ARTISTES · ${a}: ${n} playable`);
  if (n === 0) errors.push(`station "${a}" has no playable song`);
}
const specialCats = ["Romance", "Ghazals"];
for (const c of specialCats) {
  const n = entries.filter((e) => e.category === c && isPlayable(e)).length;
  stationReport.push(`  SPECIALS · ${c}: ${n} playable`);
  if (n === 0) errors.push(`station "${c}" has no playable song`);
}
{
  const n = entries.filter((e) => favourites.includes(e.id) && isPlayable(e)).length;
  stationReport.push(`  SPECIALS · Favourites: ${n} playable`);
  if (n === 0) errors.push(`station "Favourites" has no playable song`);
}
for (const [label, cat] of [["Geetmala · Evergreen", "Evergreen"], ["Geetmala · 70s", "70s"], ["Geetmala · 90s", "90s"]]) {
  const n = entries.filter((e) => e.category === cat && isPlayable(e)).length;
  stationReport.push(`  ${label}: ${n} playable`);
  if (n === 0) errors.push(`station "${label}" has no playable song`);
}

if (entries.length !== 52) errors.push(`expected 52 songs, found ${entries.length}`);

const dupIds = entries.map((e) => e.id).filter((id, i, arr) => arr.indexOf(id) !== i);
for (const d of new Set(dupIds)) errors.push(`duplicate song id: ${d}`);

console.log("VIRTUAL CARVAAN — LIBRARY VALIDATION");
console.log("====================================");
console.log(`Total entries : ${entries.length} (expected 52)`);
console.log(`Playable      : ${playable}`);
console.log(`Missing files : ${missing.length}`);
console.log(`Broken paths  : ${brokenPaths.length}`);
console.log("");
console.log("Station coverage (playable songs per station):");
for (const line of stationReport) console.log(line);

if (missing.length > 0) {
  console.log("");
  console.log(`Missing files (${missing.length}) — place these in public/audio/:`);
  for (const e of missing) console.log(`  - ${e}`);
}
if (brokenPaths.length > 0) {
  console.log("");
  console.log(`Broken paths (${brokenPaths.length}):`);
  for (const b of brokenPaths) console.log(`  - ${b}`);
}
if (errors.length > 0) {
  console.log("");
  console.log(`Station errors (${errors.length}):`);
  for (const e of errors) console.log(`  - ${e}`);
}

console.log("");
const complete = entries.length === 52 && missing.length === 0 && brokenPaths.length === 0 && errors.length === 0;
if (complete) {
  console.log("RESULT: 52/52 PLAYABLE · 0 MISSING · 0 BROKEN PATHS — library complete.");
  process.exit(0);
} else {
  console.log("RESULT: library INCOMPLETE — see above. Do not claim completion.");
  process.exit(1);
}
