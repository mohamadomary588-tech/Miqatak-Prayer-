import { isAndroidNative, isNativePlatform } from "./platform.js";

let cachedPlugin = null;

async function getDeviceSetupPlugin() {
  if (!isAndroidNative()) return null;
  if (cachedPlugin) return cachedPlugin;

  const { registerPlugin } = await import("@capacitor/core");
  cachedPlugin = registerPlugin("MiqatakDeviceSetup");
  return cachedPlugin;
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("PLUGIN_TIMEOUT")), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

export async function queryNativeDeviceSetupStatus() {
  if (!isNativePlatform()) {
    return {
      supported: false,
      notificationsEnabled: true,
      batteryOptimizationIgnored: true,
      exactAlarmAllowed: true,
      manufacturer: "Web",
      model: "Browser",
      sdkInt: 0,
      oemRequiresAutoStart: false,
      hasDirectAutoStartScreen: false,
    };
  }

  if (!isAndroidNative()) {
    return {
      supported: true,
      notificationsEnabled: false,
      batteryOptimizationIgnored: true,
      exactAlarmAllowed: true,
      manufacturer: "Apple",
      model: "iOS",
      sdkInt: 0,
      oemRequiresAutoStart: false,
      hasDirectAutoStartScreen: false,
    };
  }

  try {
    const plugin = await getDeviceSetupPlugin();
    if (!plugin) {
      throw new Error("DEVICE_SETUP_PLUGIN_UNAVAILABLE");
    }
    const res = await withTimeout(plugin.getDeviceSetupStatus(), 5000);
    return {
      supported: true,
      notificationsEnabled: Boolean(res?.notificationsEnabled),
      batteryOptimizationIgnored: Boolean(res?.batteryOptimizationIgnored),
      exactAlarmAllowed: Boolean(res?.exactAlarmAllowed),
      manufacturer: String(res?.manufacturer || "Android"),
      model: String(res?.model || "Device"),
      sdkInt: Number(res?.sdkInt) || 0,
      oemRequiresAutoStart: Boolean(res?.oemRequiresAutoStart),
      hasDirectAutoStartScreen: Boolean(res?.hasDirectAutoStartScreen),
    };
  } catch {
    return {
      supported: true,
      notificationsEnabled: false,
      batteryOptimizationIgnored: false,
      exactAlarmAllowed: false,
      manufacturer: "Android",
      model: "Unknown",
      sdkInt: 0,
      oemRequiresAutoStart: true,
      hasDirectAutoStartScreen: false,
    };
  }
}

export async function openNativeNotificationSettings() {
  const plugin = await getDeviceSetupPlugin();
  if (!plugin) return { opened: false };
  return plugin.openNotificationSettings();
}

export async function requestNativeIgnoreBatteryOptimizations() {
  const plugin = await getDeviceSetupPlugin();
  if (!plugin) return { opened: false, usedFallback: true };
  return plugin.requestIgnoreBatteryOptimizations();
}

export async function openNativeExactAlarmSystemSettings() {
  const plugin = await getDeviceSetupPlugin();
  if (!plugin) return { opened: false };
  return plugin.openExactAlarmSettings();
}

export async function openNativeAutoStartSettings() {
  const plugin = await getDeviceSetupPlugin();
  if (!plugin) return { opened: false, usedFallback: true, component: "" };
  return plugin.openAutoStartSettings();
}
