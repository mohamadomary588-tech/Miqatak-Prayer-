package main.java.app.miqatak.prayer;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import androidx.annotation.NonNull;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.pm.PackageInfoCompat;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URI;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.concurrent.TimeUnit;
import org.json.JSONObject;

public class MiqatakUpdateCheckWorker extends Worker {

    public static final String UPDATE_MANIFEST_URL = "https://miqatak-prayer.vercel.app/app-update.json";
    public static final String PREFS_NAME = "miqatak_update_prefs";
    public static final String KEY_CACHED_MANIFEST = "cached_manifest_json";
    public static final String KEY_LAST_NOTIFIED_VERSION = "last_notified_version_code";
    public static final String UPDATE_CHANNEL_ID = "miqatak_app_updates_v1";
    private static final int UPDATE_NOTIFICATION_ID = 299950;
    private static final String UNIQUE_WORK_NAME = "miqatak_periodic_update_check";

    public MiqatakUpdateCheckWorker(
            @NonNull Context context,
            @NonNull WorkerParameters workerParams) {
        super(context, workerParams);
    }

    public static void schedulePeriodicCheck(@NonNull Context context) {
        Constraints constraints = new Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build();

        PeriodicWorkRequest request = new PeriodicWorkRequest.Builder(
                MiqatakUpdateCheckWorker.class,
                15,
                TimeUnit.MINUTES)
                .setConstraints(constraints)
                .build();

        WorkManager.getInstance(context).enqueueUniquePeriodicWork(
                UNIQUE_WORK_NAME,
                ExistingPeriodicWorkPolicy.KEEP,
                request);
    }

    public static long getInstalledVersionCode(@NonNull Context context) {
        try {
            PackageInfo pInfo = context
                    .getPackageManager()
                    .getPackageInfo(context.getPackageName(), 0);
            return PackageInfoCompat.getLongVersionCode(pInfo);
        } catch (Exception ignored) {
            return 1L;
        }
    }

    public static String getInstalledVersionName(@NonNull Context context) {
        try {
            PackageInfo pInfo = context
                    .getPackageManager()
                    .getPackageInfo(context.getPackageName(), 0);
            return pInfo.versionName != null ? pInfo.versionName : "1.0.0";
        } catch (Exception ignored) {
            return "1.0.0";
        }
    }

    public static String fetchManifestJson() throws Exception {
        URL url = URI.create(UPDATE_MANIFEST_URL + "?t=" + System.currentTimeMillis()).toURL();
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("GET");
        conn.setConnectTimeout(8000);
        conn.setReadTimeout(8000);
        conn.setUseCaches(false);
        conn.setRequestProperty("Accept", "application/json");
        conn.setRequestProperty("Cache-Control", "no-cache");

        try {
            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) {
                throw new Exception("HTTP_" + code);
            }
            StringBuilder sb = new StringBuilder();
            try (
                    BufferedReader reader = new BufferedReader(
                            new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    sb.append(line);
                }
            }
            return sb.toString();
        } finally {
            conn.disconnect();
        }
    }

    private void ensureUpdateChannel(Context context, boolean isArabic) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O)
            return;

        NotificationManager nm = (NotificationManager) context.getSystemService(
                Context.NOTIFICATION_SERVICE);
        if (nm == null)
            return;

        Uri soundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
        AudioAttributes audioAttrs = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build();

        NotificationChannel channel = new NotificationChannel(
                UPDATE_CHANNEL_ID,
                isArabic ? "تحديثات تطبيق ميقاتك" : "Miqatak App Updates",
                NotificationManager.IMPORTANCE_HIGH);
        channel.setDescription(
                isArabic
                        ? "تنبيهات فورية عند توفر إصدار جديد إلزامي من ميقاتك."
                        : "Instant alerts with sound when a new Miqatak release is published.");
        channel.enableVibration(true);
        channel.setVibrationPattern(new long[] { 0, 250, 150, 250 });
        channel.enableLights(true);
        channel.setLightColor(Color.parseColor("#2DD4BF"));
        channel.setSound(soundUri, audioAttrs);
        channel.setLockscreenVisibility(NotificationCompat.VISIBILITY_PUBLIC);

        nm.createNotificationChannel(channel);
    }

    private void postUpdateNotification(
            Context context,
            String latestVersionName,
            JSONObject manifest) {
        if (!NotificationManagerCompat.from(context).areNotificationsEnabled()) {
            return;
        }

        boolean isArabic = "ar".equalsIgnoreCase(Locale.getDefault().getLanguage());
        ensureUpdateChannel(context, isArabic);

        JSONObject titleObj = manifest.optJSONObject("title");
        String defaultTitle = isArabic
                ? "تحديث جديد متاح لتطبيق ميقاتك v" + latestVersionName
                : "New Miqatak Update v" + latestVersionName + " Available";
        String title = titleObj != null
                ? titleObj.optString(isArabic ? "ar" : "en", defaultTitle)
                : defaultTitle;

        String body = isArabic
                ? "يتوفر إصدار أحدث من ميقاتك. اضغط الآن للتحديث ومتابعة استخدام التطبيق."
                : "A newer version of Miqatak is ready. Tap now to download and install the update.";

        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.addFlags(
                Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        launchIntent.putExtra("miqatak_update_prompt", true);

        int pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            pendingFlags |= PendingIntent.FLAG_IMMUTABLE;
        }

        PendingIntent contentIntent = PendingIntent.getActivity(
                context,
                UPDATE_NOTIFICATION_ID,
                launchIntent,
                pendingFlags);

        int smallIcon = context
                .getResources()
                .getIdentifier("ic_stat_miqatak", "drawable", context.getPackageName());
        if (smallIcon == 0) {
            smallIcon = context.getApplicationInfo().icon;
        }

        Uri soundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);

        NotificationCompat.Builder builder = new NotificationCompat.Builder(
                context,
                UPDATE_CHANNEL_ID)
                .setSmallIcon(smallIcon)
                .setColor(Color.parseColor("#0B3B38"))
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(NotificationCompat.CATEGORY_STATUS)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setSound(soundUri)
                .setVibrate(new long[] { 0, 250, 150, 250 })
                .setAutoCancel(true)
                .setContentIntent(contentIntent);

        try {
            NotificationManagerCompat.from(context).notify(
                    UPDATE_NOTIFICATION_ID,
                    builder.build());
        } catch (SecurityException ignored) {
            // POST_NOTIFICATIONS not granted on Android 13+
        }
    }

    @NonNull
    @Override
    public Result doWork() {
        Context context = getApplicationContext();
        try {
            String rawJson = fetchManifestJson();
            JSONObject manifest = new JSONObject(rawJson);

            long installedCode = getInstalledVersionCode(context);
            long latestCode = manifest.optLong("latestVersionCode", 0L);
            String latestName = manifest.optString("latestVersionName", "");

            SharedPreferences prefs = context.getSharedPreferences(
                    PREFS_NAME,
                    Context.MODE_PRIVATE);

            if (latestCode > installedCode) {
                prefs.edit().putString(KEY_CACHED_MANIFEST, rawJson).apply();

                long lastNotified = prefs.getLong(KEY_LAST_NOTIFIED_VERSION, 0L);
                if (latestCode > lastNotified) {
                    postUpdateNotification(context, latestName, manifest);
                    prefs.edit().putLong(KEY_LAST_NOTIFIED_VERSION, latestCode).apply();
                }
            } else if (latestCode > 0) {
                // Installed build is already up to date — clear stale cached lock
                prefs.edit().remove(KEY_CACHED_MANIFEST).apply();
            }

            return Result.success();
        } catch (Exception ignored) {
            return Result.retry();
        }
    }
}
