import fs from "node:fs";
import path from "node:path";
import { MUADHIN_CATALOG } from "../src/brain/data/adhan/muadhinCatalog.js";

const root = process.cwd();
const MIN_BYTES = 15 * 1024; // 15 KB floor (rejects empty/placeholder files)
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB ceiling (protects mobile bandwidth)

function hasValidMp3Header(buffer) {
  if (!buffer || buffer.length < 4) return false;
  // ID3v2 tag header ("ID3")
  if (buffer[0] === 0x49 && buffer[1] === 0x44 && buffer[2] === 0x33) {
    return true;
  }
  // Raw MPEG Audio frame sync (11 set bits: 0xFF followed by 0xE0 mask)
  if (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0) {
    return true;
  }
  return false;
}

const requiredTracks = [];
for (const voice of MUADHIN_CATALOG) {
  requiredTracks.push({
    id: voice.id,
    kind: "standard",
    webPath: voice.standardSrc,
  });
  if (voice.fajrSrc) {
    requiredTracks.push({
      id: voice.id,
      kind: "fajr",
      webPath: voice.fajrSrc,
    });
  }
}

let failures = 0;
let totalBytes = 0;

console.log("Verifying Muadhin Adhan audio assets in public/audio/adhan/ ...\n");

for (const track of requiredTracks) {
  const relDiskPath = path.join("public", track.webPath.replace(/^\//, ""));
  const fullPath = path.resolve(root, relDiskPath);

  if (!fs.existsSync(fullPath)) {
    console.error("  [MISSING]  " + relDiskPath + " (" + track.id + " / " + track.kind + ")");
    failures += 1;
    continue;
  }

  const stat = fs.statSync(fullPath);
  const fd = fs.openSync(fullPath, "r");
  const head = Buffer.alloc(16);
  fs.readSync(fd, head, 0, 16, 0);
  fs.closeSync(fd);

  const sizeKb = (stat.size / 1024).toFixed(1);

  if (stat.size < MIN_BYTES) {
    console.error("  [TOO SMALL] " + relDiskPath + " (" + sizeKb + " KB < 15 KB)");
    failures += 1;
    continue;
  }

  if (stat.size > MAX_BYTES) {
    console.error("  [TOO LARGE] " + relDiskPath + " (" + sizeKb + " KB > 5 MB — compress to 64-96 kbps)");
    failures += 1;
    continue;
  }

  if (!hasValidMp3Header(head)) {
    console.error("  [INVALID]  " + relDiskPath + " (not a valid MP3/ID3 binary header)");
    failures += 1;
    continue;
  }

  totalBytes += stat.size;
  console.log("  [OK]       " + relDiskPath + " (" + sizeKb + " KB)");
}

console.log(
  "\nSummary: " +
    (requiredTracks.length - failures) +
    "/" +
    requiredTracks.length +
    " tracks verified (" +
    (totalBytes / (1024 * 1024)).toFixed(2) +
    " MB total).",
);

if (failures > 0) {
  console.error("Adhan audio verification failed with " + failures + " issue(s).");
  process.exitCode = 1;
} else {
  console.log("All Muadhin Adhan audio assets passed integrity & size checks.");
}
