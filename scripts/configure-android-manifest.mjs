import fs from "node:fs";
import path from "node:path";

const manifestPath = path.resolve(
  process.cwd(),
  "android/app/src/main/AndroidManifest.xml",
);

if (!fs.existsSync(manifestPath)) {
  console.log(
    "android/app/src/main/AndroidManifest.xml not found yet — skipping manifest configuration.",
  );
  process.exit(0);
}

const REQUIRED_PERMISSIONS = [
  "android.permission.POST_NOTIFICATIONS",
  "android.permission.SCHEDULE_EXACT_ALARM",
  "android.permission.USE_EXACT_ALARM",
  "android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS",
  "android.permission.RECEIVE_BOOT_COMPLETED",
  "android.permission.WAKE_LOCK",
  "android.permission.VIBRATE",
  "android.permission.ACCESS_COARSE_LOCATION",
  "android.permission.ACCESS_FINE_LOCATION",
];

const OPTIONAL_FEATURES = ["android.hardware.location.gps"];

let xml = fs.readFileSync(manifestPath, "utf8").replace(/\r\n/g, "\n");

if (!xml.includes("</manifest>")) {
  throw new Error("Malformed AndroidManifest.xml: missing </manifest> tag.");
}

const missingPermissions = REQUIRED_PERMISSIONS.filter(
  (perm) => !xml.includes(`android:name="${perm}"`),
);

const missingFeatures = OPTIONAL_FEATURES.filter(
  (feat) => !xml.includes(`android:name="${feat}"`),
);

if (missingPermissions.length === 0 && missingFeatures.length === 0) {
  console.log(
    "AndroidManifest.xml already contains all required permissions and features.",
  );
  process.exit(0);
}

const entries = [
  ...missingPermissions.map(
    (perm) => `    <uses-permission android:name="${perm}" />`,
  ),
  ...missingFeatures.map(
    (feat) =>
      `    <uses-feature android:name="${feat}" android:required="false" />`,
  ),
];

xml = xml.replace("</manifest>", `${entries.join("\n")}\n</manifest>`);

fs.writeFileSync(manifestPath, xml, "utf8");
console.log(
  `Updated AndroidManifest.xml with ${entries.length} entries:\n- ${[...missingPermissions, ...missingFeatures].join("\n- ")}`,
);
