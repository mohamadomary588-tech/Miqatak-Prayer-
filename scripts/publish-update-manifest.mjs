import fs from "node:fs";
import path from "node:path";

const manifestPath = path.resolve(process.cwd(), "public/app-update.json");
const current = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

const verName = process.env.VER_NAME;
const verCode = Number(process.env.VER_CODE);
const tag = process.env.TAG_NAME;
const file = process.env.APK_FILE;
const sha = process.env.APK_SHA;
const size = Number(process.env.APK_SIZE);

if (!verName || !Number.isInteger(verCode) || verCode <= 0 || !tag || !file) {
  throw new Error("Missing required release environment variables.");
}

const next = {
  ...current,
  schemaVersion: 1,
  platform: "android",
  latestVersionName: verName,
  latestVersionCode: verCode,
  minSupportedVersionCode: verCode,
  forceUpdate: true,
  releasedAt: new Date().toISOString(),
  apkUrl: `https://github.com/mohamadomary588-tech/Miqatak-Prayer-/releases/download/${tag}/${file}`,
  apkSha256: sha || "",
  apkSizeBytes: Number.isFinite(size) ? size : 0,
  title: {
    en: `Miqatak v${verName} Is Ready`,
    ar: `تحديث جديد لتطبيق ميقاتك v${verName}`,
  },
};

fs.writeFileSync(manifestPath, `${JSON.stringify(next, null, 2)}\n`, "utf8");
console.log(`Updated public/app-update.json for ${tag} (versionCode ${verCode}).`);
