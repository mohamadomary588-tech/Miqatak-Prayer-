import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const PRECACHE_STATIC_CANDIDATES = [
  "site.webmanifest",
  "favicon.svg",
  "splash.css",
  "theme-init.js",
];

const INCLUDE_ASSET_RE = /^assets\/.+\.(js|css|woff2|woff|svg)$/i;
const EXCLUDE_ASSET_RE =
  /^\/?(audio\/|sw\.js$|precache-manifest\.json$|robots\.txt$|sitemap\.xml$|llms\.txt$|og-image\.)/i;

export function buildPrecacheManifest({
  version = "0.0.0",
  bundleFiles = [],
  staticFiles = [],
}) {
  const seen = new Set(["/", "/index.html"]);

  for (const file of staticFiles) {
    const normalized = file.startsWith("/") ? file : `/${file}`;
    if (!EXCLUDE_ASSET_RE.test(normalized)) {
      seen.add(normalized);
    }
  }

  for (const file of bundleFiles) {
    const clean = file.replace(/^\//, "");
    if (clean.endsWith(".map")) continue;
    if (EXCLUDE_ASSET_RE.test(clean)) continue;
    if (INCLUDE_ASSET_RE.test(clean)) {
      seen.add(`/${clean}`);
    }
  }

  const assets = Array.from(seen).sort();
  const digest = crypto
    .createHash("sha256")
    .update(`${version}\n${assets.join("\n")}`)
    .digest("hex")
    .slice(0, 10);

  return {
    version,
    revision: `${version}-${digest}`,
    generatedAt: new Date().toISOString(),
    assets,
  };
}

export function miqatakPrecachePlugin() {
  let outDir = path.resolve(process.cwd(), "dist");
  let collectedBundleFiles = [];

  return {
    name: "miqatak-precache-manifest",
    apply: "build",

    writeBundle(options, bundle) {
      outDir = options.dir
        ? path.resolve(options.dir)
        : path.resolve(process.cwd(), "dist");
      collectedBundleFiles = Object.keys(bundle || {});
    },

    closeBundle() {
      const pkg = JSON.parse(
        fs.readFileSync(path.resolve(process.cwd(), "package.json"), "utf8"),
      );

      const staticFiles = PRECACHE_STATIC_CANDIDATES.filter((file) =>
        fs.existsSync(path.join(outDir, file)),
      );

      const manifest = buildPrecacheManifest({
        version: pkg.version || "0.0.0",
        bundleFiles: collectedBundleFiles,
        staticFiles,
      });

      fs.writeFileSync(
        path.join(outDir, "precache-manifest.json"),
        `${JSON.stringify(manifest, null, 2)}\n`,
        "utf8",
      );

      const swSrcPath = path.resolve(process.cwd(), "public/sw.js");
      if (fs.existsSync(swSrcPath)) {
        const swSource = fs.readFileSync(swSrcPath, "utf8");
        const stamped = swSource.replaceAll(
          "__MIQATAK_SW_REVISION__",
          manifest.revision,
        );
        fs.writeFileSync(path.join(outDir, "sw.js"), stamped, "utf8");
      }
    },
  };
}
