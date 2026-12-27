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
  "android.permission.RECEIVE_BOOT_COMPLETED",
  "android.permission.WAKE_LOCK",
  "android.permission.VIBRATE",
  "android.permission.ACCESS_COARSE_LOCATION",
  "android.permission.ACCESS_FINE_LOCATION",
];

let xml = fs.readFileSync(manifestPath, "utf8").replace(/\r\n/g, "\n");

const missing = REQUIRED_PERMISSIONS.filter(
  (perm) => !xml.includes(`android:name="${perm}"`),
);

if (missing.length === 0) {
  console.log("AndroidManifest.xml already contains all required permissions.");
  process.exit(0);
}

const permissionBlock = missing
  .map((perm) => `    <uses-permission android:name="${perm}" />`)
  .join("\n");

if (!xml.includes("</manifest>")) {
  throw new Error("Malformed AndroidManifest.xml: missing </manifest> tag.");
}

xml = xml.replace("</manifest>", `${permissionBlock}\n</manifest>`);

fs.writeFileSync(manifestPath, xml, "utf8");
console.log(
  `Added ${missing.length} Android permissions to AndroidManifest.xml:\n- ${missing.join("\n- ")}`,
);
