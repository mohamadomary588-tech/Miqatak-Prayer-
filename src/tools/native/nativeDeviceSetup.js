import { isAndroidNative, isNativePlatform } from "./platform.js";

let cachedPlugin = null;

async function getDeviceSetupPlugin() {
  if (!isAndroidNative()) return null;
  if (cachedPlugin) return cachedPlugin;

  const direct =
    typeof window !== "undefined"
      ? window.Capacitor?.Plugins?.MiqatakDeviceSetup
      : null;
  if (direct) {
    cachedPlugin = direct;
    return cachedPlugin;
  }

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

function extractErrorCode(err) {
  return String(err?.code || err?.message || "BRIDGE_ERROR").slice(0, 120);
}

export async function queryNativeDeviceSetupStatus() {
  if (!isNativePlatform()) {
    return {
      supported: false,
      bridgeAvailable: true,
      bridgeError: "",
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
      bridgeAvailable: true,
      bridgeError: "",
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
    const res = await withTimeout(plugin.getDeviceSetupStatus(), 4000);
    return {
      supported: true,
      bridgeAvailable: true,
      bridgeError: "",
      notificationsEnabled: Boolean(res?.notificationsEnabled),
      batteryOptimizationIgnored: Boolean(res?.batteryOptimizationIgnored),
      exactAlarmAllowed: Boolean(res?.exactAlarmAllowed),
      manufacturer: String(res?.manufacturer || "Android"),
      model: String(res?.model || "Device"),
      sdkInt: Number(res?.sdkInt) || 0,
      oemRequiresAutoStart: Boolean(res?.oemRequiresAutoStart),
      hasDirectAutoStartScreen: Boolean(res?.hasDirectAutoStartScreen),
    };
  } catch (err) {
    return {
      supported: true,
      bridgeAvailable: false,
      bridgeError: extractErrorCode(err),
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

export async function requestOrOpenNativeNotifications() {
  try {
    const plugin = await getDeviceSetupPlugin();
    if (!plugin) return { opened: false, error: "PLUGIN_UNAVAILABLE" };
    if (typeof plugin.requestOrOpenNotifications === "function") {
      return await withTimeout(plugin.requestOrOpenNotifications(), 4000);
    }
    return await withTimeout(plugin.openNotificationSettings(), 4000);
  } catch (err) {
    return { opened: false, error: extractErrorCode(err) };
  }
}

export async function openNativeNotificationSettings() {
  try {
    const plugin = await getDeviceSetupPlugin();
    if (!plugin) return { opened: false, error: "PLUGIN_UNAVAILABLE" };
    return await withTimeout(plugin.openNotificationSettings(), 4000);
  } catch (err) {
    return { opened: false, error: extractErrorCode(err) };
  }
}

export async function requestNativeIgnoreBatteryOptimizations() {
  try {
    const plugin = await getDeviceSetupPlugin();
    if (!plugin) {
      return { opened: false, usedFallback: true, error: "PLUGIN_UNAVAILABLE" };
    }
    return await withTimeout(plugin.requestIgnoreBatteryOptimizations(), 4000);
  } catch (err) {
    return { opened: false, usedFallback: true, error: extractErrorCode(err) };
  }
}

export async function openNativeExactAlarmSystemSettings() {
  try {
    const plugin = await getDeviceSetupPlugin();
    if (!plugin) return { opened: false, error: "PLUGIN_UNAVAILABLE" };
    return await withTimeout(plugin.openExactAlarmSettings(), 4000);
  } catch (err) {
    return { opened: false, error: extractErrorCode(err) };
  }
}

export async function openNativeAutoStartSettings() {
  try {
    const plugin = await getDeviceSetupPlugin();
    if (!plugin) {
      return {
        opened: false,
        usedFallback: true,
        component: "",
        error: "PLUGIN_UNAVAILABLE",
      };
    }
    return await withTimeout(plugin.openAutoStartSettings(), 4000);
  } catch (err) {
    return {
      opened: false,
      usedFallback: true,
      component: "",
      error: extractErrorCode(err),
    };
  }
}
