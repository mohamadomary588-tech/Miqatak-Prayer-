import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const svgPath = path.resolve(root, "public/favicon.svg");
const androidResDir = path.resolve(root, "android/app/src/main/res");

const BRAND_BG_HEX = "#071D1B";
const BRAND_BG_RGBA = { r: 7, g: 29, b: 27, alpha: 1 };

const LAUNCHER_DENSITIES = [
  { folder: "mipmap-mdpi", legacySize: 48, adaptiveSize: 108 },
  { folder: "mipmap-hdpi", legacySize: 72, adaptiveSize: 162 },
  { folder: "mipmap-xhdpi", legacySize: 96, adaptiveSize: 216 },
  { folder: "mipmap-xxhdpi", legacySize: 144, adaptiveSize: 324 },
  { folder: "mipmap-xxxhdpi", legacySize: 192, adaptiveSize: 432 },
];

if (!fs.existsSync(svgPath)) {
  throw new Error(`Brand icon SVG not found at ${svgPath}`);
}

if (!fs.existsSync(androidResDir)) {
  console.log(
    "android/app/src/main/res not found yet — skipping brand asset sync.",
  );
  process.exit(0);
}

const svgBuffer = fs.readFileSync(svgPath);

async function renderSvgAtSize(px) {
  return sharp(svgBuffer, { density: 512 })
    .resize(px, px, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();
}

async function generateLauncherIcons() {
  for (const { folder, legacySize, adaptiveSize } of LAUNCHER_DENSITIES) {
    const dir = path.join(androidResDir, folder);
    fs.mkdirSync(dir, { recursive: true });

    // 1. Adaptive foreground (64% inside 108dp canvas stays safely inside 66dp visible mask)
    const fgMarkSize = Math.round(adaptiveSize * 0.64);
    const fgMark = await renderSvgAtSize(fgMarkSize);
    const fgBuf = await sharp({
      create: {
        width: adaptiveSize,
        height: adaptiveSize,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([{ input: fgMark, gravity: "center" }])
      .png()
      .toBuffer();
    fs.writeFileSync(path.join(dir, "ic_launcher_foreground.png"), fgBuf);

    // 2. Legacy square launcher icon
    const legacyMarkSize = Math.round(legacySize * 0.84);
    const legacyMark = await renderSvgAtSize(legacyMarkSize);
    const squareBuf = await sharp({
      create: {
        width: legacySize,
        height: legacySize,
        channels: 4,
        background: BRAND_BG_RGBA,
      },
    })
      .composite([{ input: legacyMark, gravity: "center" }])
      .png()
      .toBuffer();
    fs.writeFileSync(path.join(dir, "ic_launcher.png"), squareBuf);

    // 3. Legacy round launcher icon (circular alpha mask)
    const radius = legacySize / 2;
    const circleMask = Buffer.from(
      `<svg width="${legacySize}" height="${legacySize}" xmlns="http://www.w3.org/2000/svg"><circle cx="${radius}" cy="${radius}" r="${radius}" fill="#ffffff"/></svg>`,
    );
    const roundBuf = await sharp(squareBuf)
      .composite([{ input: circleMask, blend: "dest-in" }])
      .png()
      .toBuffer();
    fs.writeFileSync(path.join(dir, "ic_launcher_round.png"), roundBuf);

    // 4. Overwrite any Capacitor default mipmap background PNG if present
    const bgPngPath = path.join(dir, "ic_launcher_background.png");
    if (fs.existsSync(bgPngPath)) {
      const solidBgBuf = await sharp({
        create: {
          width: adaptiveSize,
          height: adaptiveSize,
          channels: 4,
          background: BRAND_BG_RGBA,
        },
      })
        .png()
        .toBuffer();
      fs.writeFileSync(bgPngPath, solidBgBuf);
    }
  }

  // Adaptive icon background color & XML descriptors (Android 8+)
  const valuesDir = path.join(androidResDir, "values");
  fs.mkdirSync(valuesDir, { recursive: true });
  fs.writeFileSync(
    path.join(valuesDir, "ic_launcher_background.xml"),
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">${BRAND_BG_HEX}</color>
</resources>
`,
    "utf8",
  );

  const anyDpiDir = path.join(androidResDir, "mipmap-anydpi-v26");
  fs.mkdirSync(anyDpiDir, { recursive: true });
  const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`;
  fs.writeFileSync(
    path.join(anyDpiDir, "ic_launcher.xml"),
    adaptiveXml,
    "utf8",
  );
  fs.writeFileSync(
    path.join(anyDpiDir, "ic_launcher_round.xml"),
    adaptiveXml,
    "utf8",
  );
}

async function generateSplashScreens() {
  let updatedCount = 0;

  for (const entry of fs.readdirSync(androidResDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || !entry.name.startsWith("drawable")) continue;
    const splashPath = path.join(androidResDir, entry.name, "splash.png");
    if (!fs.existsSync(splashPath)) continue;

    const existingBuf = fs.readFileSync(splashPath);
    const meta = await sharp(existingBuf).metadata();
    const width = meta.width || 1080;
    const height = meta.height || 1920;
    const markSize = Math.max(96, Math.round(Math.min(width, height) * 0.24));
    const markBuf = await renderSvgAtSize(markSize);

    const splashBuf = await sharp({
      create: {
        width,
        height,
        channels: 4,
        background: BRAND_BG_RGBA,
      },
    })
      .composite([{ input: markBuf, gravity: "center" }])
      .png()
      .toBuffer();

    fs.writeFileSync(splashPath, splashBuf);
    updatedCount += 1;
  }

  return updatedCount;
}

await generateLauncherIcons();
const splashCount = await generateSplashScreens();

console.log(
  `Synced Miqatak adaptive/legacy Android launcher icons (5 densities) and ${splashCount} splash screen(s) from public/favicon.svg.`,
);
