import fs from "node:fs";
import path from "node:path";
import {
  ANDROID_RAW_NAME_RE,
  NATIVE_ADHAN_TRACKS,
} from "../src/tools/native/nativeAudioMap.js";

const root = process.cwd();
const androidResRawDir = path.resolve(root, "android/app/src/main/res/raw");

let missingSources = 0;

for (const track of NATIVE_ADHAN_TRACKS) {
  if (!ANDROID_RAW_NAME_RE.test(track.androidRawName)) {
    throw new Error(`Invalid Android raw name: ${track.androidRawName}`);
  }

  const srcPath = path.resolve(root, "public", track.webSrc.replace(/^\//, ""));
  if (!fs.existsSync(srcPath) || fs.statSync(srcPath).size === 0) {
    console.error(`Missing or empty source audio: ${srcPath}`);
    missingSources += 1;
  }
}

if (missingSources > 0) {
  process.exit(1);
}

const androidProjectExists = fs.existsSync(path.resolve(root, "android/app"));
if (!androidProjectExists) {
  console.log(
    `Verified ${NATIVE_ADHAN_TRACKS.length} native Adhan audio mappings (android/ not generated yet — skipping res/raw copy).`,
  );
  process.exit(0);
}

fs.mkdirSync(androidResRawDir, { recursive: true });

for (const track of NATIVE_ADHAN_TRACKS) {
  const srcPath = path.resolve(root, "public", track.webSrc.replace(/^\//, ""));
  const destPath = path.join(androidResRawDir, track.androidSoundFile);
  fs.copyFileSync(srcPath, destPath);
}

console.log(
  `Synced ${NATIVE_ADHAN_TRACKS.length} Adhan MP3 tracks into android/app/src/main/res/raw/.`,
);
