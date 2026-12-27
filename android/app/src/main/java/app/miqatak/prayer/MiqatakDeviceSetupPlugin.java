package app.miqatak.prayer;

import android.app.AlarmManager;
import android.content.ActivityNotFoundException;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import androidx.core.app.NotificationManagerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Locale;

@CapacitorPlugin(name = "MiqatakDeviceSetup")
public class MiqatakDeviceSetupPlugin extends Plugin {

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

    private boolean isAggressiveOem(String manufacturerLower) {
        return manufacturerLower.contains("xiaomi")
                || manufacturerLower.contains("redmi")
                || manufacturerLower.contains("poco")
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

    private Intent buildAppDetailsIntent(Context context) {
        Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
        intent.setData(Uri.parse("package:" + context.getPackageName()));
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return intent;
    }

    private boolean canResolveIntent(Context context, Intent intent) {
        PackageManager pm = context.getPackageManager();
        return pm != null && intent.resolveActivity(pm) != null;
    }

    private boolean startIntentDirectly(Context context, Intent intent) {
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

    @PluginMethod
    public void getDeviceSetupStatus(PluginCall call) {
        Context context = getContext();
        String pkg = context.getPackageName();

        boolean notificationsEnabled = NotificationManagerCompat.from(context).areNotificationsEnabled();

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
    public void openNotificationSettings(PluginCall call) {
        Context context = getContext();
        boolean opened = false;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            Intent intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
            intent.putExtra(Settings.EXTRA_APP_PACKAGE, context.getPackageName());
            opened = startIntentDirectly(context, intent);
        }

        if (!opened) {
            opened = startIntentDirectly(context, buildAppDetailsIntent(context));
        }

        JSObject ret = new JSObject();
        ret.put("opened", opened);
        call.resolve(ret);
    }

    @PluginMethod
    public void requestIgnoreBatteryOptimizations(PluginCall call) {
        Context context = getContext();
        String pkg = context.getPackageName();
        boolean opened = false;
        boolean usedFallback = false;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            Intent direct = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
            direct.setData(Uri.parse("package:" + pkg));
            opened = startIntentDirectly(context, direct);

            if (!opened) {
                usedFallback = true;
                Intent listIntent = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
                opened = startIntentDirectly(context, listIntent);
            }
        }

        if (!opened) {
            usedFallback = true;
            opened = startIntentDirectly(context, buildAppDetailsIntent(context));
        }

        JSObject ret = new JSObject();
        ret.put("opened", opened);
        ret.put("usedFallback", usedFallback);
        call.resolve(ret);
    }

    @PluginMethod
    public void openExactAlarmSettings(PluginCall call) {
        Context context = getContext();
        boolean opened = false;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            Intent intent = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM);
            intent.setData(Uri.parse("package:" + context.getPackageName()));
            opened = startIntentDirectly(context, intent);
        }

        if (!opened) {
            opened = startIntentDirectly(context, buildAppDetailsIntent(context));
        }

        JSObject ret = new JSObject();
        ret.put("opened", opened);
        call.resolve(ret);
    }

    @PluginMethod
    public void openAutoStartSettings(PluginCall call) {
        Context context = getContext();
        boolean opened = false;
        boolean usedFallback = false;
        String matchedComponent = "";

        for (String[] comp : OEM_AUTOSTART_COMPONENTS) {
            Intent intent = new Intent();
            intent.setComponent(new ComponentName(comp[0], comp[1]));
            if (startIntentDirectly(context, intent)) {
                opened = true;
                matchedComponent = comp[0] + "/" + comp[1];
                break;
            }
        }

        if (!opened) {
            usedFallback = true;
            opened = startIntentDirectly(context, buildAppDetailsIntent(context));
        }

        JSObject ret = new JSObject();
        ret.put("opened", opened);
        ret.put("usedFallback", usedFallback);
        ret.put("component", matchedComponent);
        call.resolve(ret);
    }
}
