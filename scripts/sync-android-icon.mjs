import fs from "node:fs";
import path from "node:path";

const androidAppDir = path.resolve(process.cwd(), "android/app");
if (!fs.existsSync(androidAppDir)) {
  console.log("android/app not found yet — skipping notification icon sync.");
  process.exit(0);
}

const drawableDir = path.join(androidAppDir, "src/main/res/drawable");
fs.mkdirSync(drawableDir, { recursive: true });

const iconXml = `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFFFF"
        android:pathData="M21,12.79A9,9 0 1,1 11.21,3A7,7 0 0,0 21,12.79Z" />
</vector>
`;

const iconPath = path.join(drawableDir, "ic_stat_miqatak.xml");
fs.writeFileSync(iconPath, iconXml, "utf8");
console.log(
  "Synced monochrome notification icon -> res/drawable/ic_stat_miqatak.xml",
);
