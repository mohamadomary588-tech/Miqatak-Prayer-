package app.miqatak.prayer;

import android.Manifest;
import android.app.Activity;
import android.app.AlarmManager;
import android.content.ActivityNotFoundException;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Locale;

@CapacitorPlugin(name = "MiqatakDeviceSetup")
public class MiqatakDeviceSetupPlugin extends Plugin {

    private static final String PREFS_NAME = "miqatak_device_setup_prefs";
    private static final String KEY_ASKED_RUNTIME_NOTIF = "asked_runtime_notif_v1";
    private static final int REQ_CODE_POST_NOTIFICATIONS = 9101;

    private static final String[][] OEM_AUTOSTART_COMPONENTS = new String[][] {
            { "com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity" },
            { "com.miui.securitycenter", "com.miui.powercenter.PowerSettings" },
            { "com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity" },
            { "com.huawei.systemmanager", "com.huawei.systemmanager.optimize.process.ProtectActivity" },
            { "com.huawei.systemmanager", "com.huawei.systemmanager.appcontrol.activity.StartupAppControlActivity" },
            { "com.coloros.safecenter", "com.coloros.safecenter.permission.startup.StartupAppListActivity" },
            { "com.coloros.safecenter", "com.coloros.safecenter.startupapp.StartupAppListActivity" },
            { "com.oplus.battery", "com.oplus.powermanager.fuelgaue.PowerUsageModelActivity" },
            { "com.oppo.safe", "com.oppo.safe.permission.startup.StartupAppListActivity" },
            { "com.iqoo.secure", "com.iqoo.secure.ui.phoneoptimize.AddWhiteListActivity" },
            { "com.iqoo.secure", "com.iqoo.secure.ui.phoneoptimize.BgStartUpManager" },
            { "com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity" },
            { "com.oneplus.security", "com.oneplus.security.chainlaunch.view.ChainLaunchAppListActivity" },
            { "com.samsung.android.lool", "com.samsung.android.sm.battery.ui.BatteryActivity" },
            { "com.samsung.android.sm", "com.samsung.android.sm.battery.ui.BatteryActivity" },
            { "com.asus.mobilemanager", "com.asus.mobilemanager.powersaver.PowerSaverSettings" },
            { "com.asus.mobilemanager", "com.asus.mobilemanager.autostart.AutoStartActivity" },
            { "com.transsion.phonemaster", "com.cyin.himgr.autostart.AutoStartActivity" },
            { "com.letv.android.letvsafe", "com.letv.android.letvsafe.AutobootManageActivity" },
            { "com.meizu.safe", "com.meizu.safe.permission.SmartBGActivity" }
    };

    private boolean isXiaomiFamily(String manufacturerLower) {
        return manufacturerLower.contains("xiaomi")
                || manufacturerLower.contains("redmi")
                || manufacturerLower.contains("poco");
    }

    private boolean isAggressiveOem(String manufacturerLower) {
        return isXiaomiFamily(manufacturerLower)
                || manufacturerLower.contains("huawei")
                || manufacturerLower.contains("honor")
                || manufacturerLower.contains("oppo")
                || manufacturerLower.contains("realme")
                || manufacturerLower.contains("vivo")
                || manufacturerLower.contains("iqoo")
                || manufacturerLower.contains("oneplus")
                || manufacturerLower.contains("samsung")
                || manufacturerLower.contains("asus")
                || manufacturerLower.contains("tecno")
                || manufacturerLower.contains("infinix")
                || manufacturerLower.contains("meizu");
    }

    private boolean isNotificationsGranted(Context context) {
        boolean enabled = NotificationManagerCompat.from(context).areNotificationsEnabled();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            boolean postGranted = ContextCompat.checkSelfPermission(
                    context, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
            return enabled && postGranted;
        }
        return enabled;
    }

    private Intent buildAppDetailsIntent(Context context) {
        Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
        intent.setData(Uri.parse("package:" + context.getPackageName()));
        return intent;
    }

    private boolean canResolveIntent(Context context, Intent intent) {
        PackageManager pm = context.getPackageManager();
        return pm != null && intent.resolveActivity(pm) != null;
    }

    private boolean startIntentSafely(Intent intent) {
        Activity activity = getActivity();
        if (activity != null) {
            try {
                activity.startActivity(intent);
                return true;
            } catch (ActivityNotFoundException | SecurityException ignored) {
                // Fall through to context launch
            } catch (Exception ignored) {
                // Fall through to context launch
            }
        }
        Context context = getContext();
        if (context == null)
            return false;
        try {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(intent);
            return true;
        } catch (ActivityNotFoundException | SecurityException ignored) {
            return false;
        } catch (Exception ignored) {
            return false;
        }
    }

    private String launchNotificationSettingsScreen(Context context) {
        String pkg = context.getPackageName();
        int uid = context.getApplicationInfo().uid;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            Intent intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
            intent.putExtra(Settings.EXTRA_APP_PACKAGE, pkg);
            intent.putExtra("app_package", pkg);
            intent.putExtra("app_uid", uid);
            if (startIntentSafely(intent)) {
                return "ACTION_APP_NOTIFICATION_SETTINGS";
            }
        } else {
            Intent intent = new Intent("android.settings.APP_NOTIFICATION_SETTINGS");
            intent.putExtra("app_package", pkg);
            intent.putExtra("app_uid", uid);
            if (startIntentSafely(intent)) {
                return "APP_NOTIFICATION_SETTINGS_LEGACY";
            }
        }

        if (startIntentSafely(buildAppDetailsIntent(context))) {
            return "ACTION_APPLICATION_DETAILS_SETTINGS";
        }
        return "";
    }

    @PluginMethod
    public void getDeviceSetupStatus(PluginCall call) {
        Context context = getContext();
        String pkg = context.getPackageName();

        boolean notificationsEnabled = isNotificationsGranted(context);

        boolean batteryOptimizationIgnored = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            PowerManager pm = (PowerManager) context.getSystemService(Context.POWER_SERVICE);
            batteryOptimizationIgnored = pm != null && pm.isIgnoringBatteryOptimizations(pkg);
        }

        boolean exactAlarmAllowed = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            exactAlarmAllowed = am != null && am.canScheduleExactAlarms();
        }

        String manufacturer = Build.MANUFACTURER != null ? Build.MANUFACTURER : "Unknown";
        String manufacturerLower = manufacturer.toLowerCase(Locale.US);

        boolean hasOemIntent = false;
        for (String[] comp : OEM_AUTOSTART_COMPONENTS) {
            Intent probe = new Intent().setComponent(new ComponentName(comp[0], comp[1]));
            if (canResolveIntent(context, probe)) {
                hasOemIntent = true;
                break;
            }
        }

        JSObject ret = new JSObject();
        ret.put("notificationsEnabled", notificationsEnabled);
        ret.put("batteryOptimizationIgnored", batteryOptimizationIgnored);
        ret.put("exactAlarmAllowed", exactAlarmAllowed);
        ret.put("manufacturer", manufacturer);
        ret.put("model", Build.MODEL != null ? Build.MODEL : "Unknown");
        ret.put("sdkInt", Build.VERSION.SDK_INT);
        ret.put("oemRequiresAutoStart", hasOemIntent || isAggressiveOem(manufacturerLower));
        ret.put("hasDirectAutoStartScreen", hasOemIntent);
        call.resolve(ret);
    }

    @PluginMethod
    public void requestOrOpenNotifications(PluginCall call) {
        Context context = getContext();
        if (isNotificationsGranted(context)) {
            JSObject ret = new JSObject();
            ret.put("opened", true);
            ret.put("alreadyEnabled", true);
            ret.put("target", "ALREADY_ENABLED");
            call.resolve(ret);
            return;
        }

        Activity activity = getActivity();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && activity != null) {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            boolean alreadyAsked = prefs.getBoolean(KEY_ASKED_RUNTIME_NOTIF, false);
            boolean postMissing = ContextCompat.checkSelfPermission(
                    context, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED;
            boolean shouldShowRationale = ActivityCompat.shouldShowRequestPermissionRationale(
                    activity, Manifest.permission.POST_NOTIFICATIONS);

            if (postMissing && (!alreadyAsked || shouldShowRationale)) {
                prefs.edit().putBoolean(KEY_ASKED_RUNTIME_NOTIF, true).apply();
                activity.runOnUiThread(() -> ActivityCompat.requestPermissions(
                        activity,
                        new String[] { Manifest.permission.POST_NOTIFICATIONS },
                        REQ_CODE_POST_NOTIFICATIONS));
                JSObject ret = new JSObject();
                ret.put("opened", true);
                ret.put("alreadyEnabled", false);
                ret.put("target", "RUNTIME_PERMISSION_DIALOG");
                call.resolve(ret);
                return;
            }
        }

        String target = launchNotificationSettingsScreen(context);
        JSObject ret = new JSObject();
        ret.put("opened", !target.isEmpty());
        ret.put("alreadyEnabled", false);
        ret.put("target", target);
        call.resolve(ret);
    }

    @PluginMethod
    public void openNotificationSettings(PluginCall call) {
        String target = launchNotificationSettingsScreen(getContext());
        JSObject ret = new JSObject();
        ret.put("opened", !target.isEmpty());
        ret.put("target", target);
        call.resolve(ret);
    }

    @PluginMethod
    public void requestIgnoreBatteryOptimizations(PluginCall call) {
        Context context = getContext();
        String pkg = context.getPackageName();
        String manufacturerLower = (Build.MANUFACTURER != null ? Build.MANUFACTURER : "").toLowerCase(Locale.US);
        boolean opened = false;
        boolean usedFallback = false;
        String target = "";

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            PowerManager pm = (PowerManager) context.getSystemService(Context.POWER_SERVICE);
            if (pm != null && pm.isIgnoringBatteryOptimizations(pkg)) {
                JSObject ret = new JSObject();
                ret.put("opened", true);
                ret.put("alreadyIgnored", true);
                ret.put("usedFallback", false);
                ret.put("target", "ALREADY_IGNORED");
                call.resolve(ret);
                return;
            }

            // 1. Direct system dialog (requires REQUEST_IGNORE_BATTERY_OPTIMIZATIONS)
            Intent direct = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
            direct.setData(Uri.parse("package:" + pkg));
            if (canResolveIntent(context, direct)) {
                opened = startIntentSafely(direct);
                if (opened)
                    target = "ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS";
            }

            // 2. MIUI / HyperOS direct per-app Battery Saver ("No restrictions") screen
            if (!opened && isXiaomiFamily(manufacturerLower)) {
                Intent miuiBattery = new Intent();
                miuiBattery.setComponent(new ComponentName(
                        "com.miui.powerkeeper",
                        "com.miui.powerkeeper.ui.HiddenAppsConfigActivity"));
                miuiBattery.putExtra("package_name", pkg);
                miuiBattery.putExtra("package_label", "Miqatak");
                opened = startIntentSafely(miuiBattery);
                if (opened)
                    target = "MIUI_HIDDEN_APPS_BATTERY";
            }

            // 3. Standard Android Battery Optimization list
            if (!opened) {
                usedFallback = true;
                Intent listIntent = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
                opened = startIntentSafely(listIntent);
                if (opened)
                    target = "ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS";
            }
        }

        // 4. Guaranteed App Info fallback
        if (!opened) {
            usedFallback = true;
            opened = startIntentSafely(buildAppDetailsIntent(context));
            if (opened)
                target = "ACTION_APPLICATION_DETAILS_SETTINGS";
        }

        JSObject ret = new JSObject();
        ret.put("opened", opened);
        ret.put("alreadyIgnored", false);
        ret.put("usedFallback", usedFallback);
        ret.put("target", target);
        call.resolve(ret);
    }

    @PluginMethod
    public void openExactAlarmSettings(PluginCall call) {
        Context context = getContext();
        boolean opened = false;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            Intent intent = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM);
            intent.setData(Uri.parse("package:" + context.getPackageName()));
            opened = startIntentSafely(intent);
        }

        if (!opened) {
            opened = startIntentSafely(buildAppDetailsIntent(context));
        }

        JSObject ret = new JSObject();
        ret.put("opened", opened);
        call.resolve(ret);
    }

    @PluginMethod
    public void openAutoStartSettings(PluginCall call) {
        Context context = getContext();
        String pkg = context.getPackageName();
        String manufacturerLower = (Build.MANUFACTURER != null ? Build.MANUFACTURER : "").toLowerCase(Locale.US);
        boolean opened = false;
        boolean usedFallback = false;
        String matchedComponent = "";

        for (String[] comp : OEM_AUTOSTART_COMPONENTS) {
            Intent intent = new Intent();
            intent.setComponent(new ComponentName(comp[0], comp[1]));
            if (canResolveIntent(context, intent) && startIntentSafely(intent)) {
                opened = true;
                matchedComponent = comp[0] + "/" + comp[1];
                break;
            }
        }

        if (!opened && isXiaomiFamily(manufacturerLower)) {
            Intent miuiPerm = new Intent("miui.intent.action.APP_PERM_EDITOR");
            miuiPerm.putExtra("extra_pkgname", pkg);
            if (startIntentSafely(miuiPerm)) {
                opened = true;
                matchedComponent = "miui.intent.action.APP_PERM_EDITOR";
            }
        }

        if (!opened) {
            usedFallback = true;
            opened = startIntentSafely(buildAppDetailsIntent(context));
            if (opened)
                matchedComponent = "ACTION_APPLICATION_DETAILS_SETTINGS";
        }

        JSObject ret = new JSObject();
        ret.put("opened", opened);
        ret.put("usedFallback", usedFallback);
        ret.put("component", matchedComponent);
        call.resolve(ret);
    }
}
