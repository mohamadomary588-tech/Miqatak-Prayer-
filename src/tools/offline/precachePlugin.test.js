import { describe, expect, it } from "vitest";
import { buildPrecacheManifest } from "../../../scripts/vite-precache-plugin.mjs";

describe("buildPrecacheManifest", () => {
  it("includes shell routes, core static files, and hashed JS/CSS assets while excluding maps and audio", () => {
    const manifest = buildPrecacheManifest({
      version: "1.4.0",
      staticFiles: ["site.webmanifest", "favicon.svg", "splash.css", "theme-init.js"],
      bundleFiles: [
        "assets/index-abc123.js",
        "assets/vendor-react-def456.js",
        "assets/index-abc123.css",
        "assets/index-abc123.js.map",
        "audio/adhan/makkah-mulla.mp3",
        "sw.js",
        "precache-manifest.json",
        "robots.txt",
        "og-image.jpg",
      ],
    });

    expect(manifest.version).toBe("1.4.0");
    expect(manifest.revision).toMatch(/^1\.4\.0-[a-f0-9]{10}$/);
    expect(manifest.assets).toContain("/");
    expect(manifest.assets).toContain("/index.html");
    expect(manifest.assets).toContain("/site.webmanifest");
    expect(manifest.assets).toContain("/assets/index-abc123.js");
    expect(manifest.assets).toContain("/assets/index-abc123.css");

    expect(manifest.assets).not.toContain("/assets/index-abc123.js.map");
    expect(manifest.assets).not.toContain("/audio/adhan/makkah-mulla.mp3");
    expect(manifest.assets).not.toContain("/sw.js");
    expect(manifest.assets).not.toContain("/precache-manifest.json");
    expect(manifest.assets).not.toContain("/robots.txt");
    expect(manifest.assets).not.toContain("/og-image.jpg");
  });

  it("produces deterministic revisions and changes hash when bundle files change", () => {
    const a = buildPrecacheManifest({
      version: "1.4.0",
      bundleFiles: ["assets/app-111.js"],
      staticFiles: ["favicon.svg"],
    });
    const b = buildPrecacheManifest({
      version: "1.4.0",
      bundleFiles: ["assets/app-111.js"],
      staticFiles: ["favicon.svg"],
    });
    const c = buildPrecacheManifest({
      version: "1.4.0",
      bundleFiles: ["assets/app-222.js"],
      staticFiles: ["favicon.svg"],
    });

    expect(a.revision).toBe(b.revision);
    expect(a.revision).not.toBe(c.revision);
  });
});
