import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const manifestPath = path.resolve(
  root,
  "android/app/src/main/AndroidManifest.xml",
);
const filePathsXmlPath = path.resolve(
  root,
  "android/app/src/main/res/xml/file_paths.xml",
);
const appBuildGradlePath = path.resolve(root, "android/app/build.gradle");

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
  "android.permission.REQUEST_INSTALL_PACKAGES",
  "android.permission.ACCESS_NETWORK_STATE",
  "android.permission.RECEIVE_BOOT_COMPLETED",
  "android.permission.WAKE_LOCK",
  "android.permission.VIBRATE",
  "android.permission.ACCESS_COARSE_LOCATION",
  "android.permission.ACCESS_FINE_LOCATION",
];

const OPTIONAL_FEATURES = ["android.hardware.location.gps"];

const OEM_QUERY_PACKAGES = [
  "com.miui.securitycenter",
  "com.miui.powerkeeper",
  "com.huawei.systemmanager",
  "com.coloros.safecenter",
  "com.oplus.battery",
  "com.oppo.safe",
  "com.iqoo.secure",
  "com.vivo.permissionmanager",
  "com.oneplus.security",
  "com.samsung.android.lool",
  "com.samsung.android.sm",
  "com.asus.mobilemanager",
  "com.transsion.phonemaster",
  "com.letv.android.letvsafe",
  "com.meizu.safe",
];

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

const additions = [
  ...missingPermissions.map(
    (perm) => `    <uses-permission android:name="${perm}" />`,
  ),
  ...missingFeatures.map(
    (feat) =>
      `    <uses-feature android:name="${feat}" android:required="false" />`,
  ),
];

if (additions.length > 0) {
  xml = xml.replace("</manifest>", `${additions.join("\n")}\n</manifest>`);
}

if (!xml.includes("com.miui.securitycenter")) {
  const queriesBlock = [
    "    <queries>",
    ...OEM_QUERY_PACKAGES.map(
      (pkg) => `        <package android:name="${pkg}" />`,
    ),
    "    </queries>",
  ].join("\n");
  xml = xml.replace("</manifest>", `${queriesBlock}\n</manifest>`);
}

fs.writeFileSync(manifestPath, xml, "utf8");
console.log(
  `Verified AndroidManifest.xml (${missingPermissions.length} permissions, ${missingFeatures.length} features added; OEM <queries> ready).`,
);

// Ensure FileProvider exposes cache/updates/ for verified in-app APK installation
if (fs.existsSync(filePathsXmlPath)) {
  let fpXml = fs.readFileSync(filePathsXmlPath, "utf8").replace(/\r\n/g, "\n");
  if (!fpXml.includes('name="miqatak_updates"')) {
    fpXml = fpXml.replace(
      "</paths>",
      '    <cache-path name="miqatak_updates" path="updates/" />\n</paths>',
    );
    fs.writeFileSync(filePathsXmlPath, fpXml, "utf8");
    console.log("Added miqatak_updates cache-path to res/xml/file_paths.xml.");
  }
}

// Ensure AndroidX WorkManager dependency is present in android/app/build.gradle
if (fs.existsSync(appBuildGradlePath)) {
  let gradle = fs
    .readFileSync(appBuildGradlePath, "utf8")
    .replace(/\r\n/g, "\n");
  if (!gradle.includes("androidx.work:work-runtime")) {
    gradle = gradle.replace(
      "dependencies {",
      'dependencies {\n    implementation "androidx.work:work-runtime:2.11.2"',
    );
    fs.writeFileSync(appBuildGradlePath, gradle, "utf8");
    console.log(
      "Added androidx.work:work-runtime:2.11.2 to android/app/build.gradle.",
    );
  }
}
