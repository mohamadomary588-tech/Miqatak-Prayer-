package main.java.app.miqatak.prayer;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(name = "MiqatakAppUpdater")
public class MiqatakAppUpdaterPlugin extends Plugin {

    private static final String ALLOWED_APK_PREFIX = "https://github.com/mohamadomary588-tech/Miqatak-Prayer-/releases/download/";
    private static final String ALLOWED_RELEASE_PREFIX = "https://github.com/mohamadomary588-tech/Miqatak-Prayer-/releases";

    private final ExecutorService executor = Executors.newSingleThreadExecutor();

    @PluginMethod
    public void getInstalledVersion(PluginCall call) {
        Context context = getContext();
        SharedPreferences prefs = context.getSharedPreferences(
                MiqatakUpdateCheckWorker.PREFS_NAME,
                Context.MODE_PRIVATE);

        long installedCode = MiqatakUpdateCheckWorker.getInstalledVersionCode(context);
        String installedName = MiqatakUpdateCheckWorker.getInstalledVersionName(context);
        String cachedManifest = prefs.getString(
                MiqatakUpdateCheckWorker.KEY_CACHED_MANIFEST,
                "");

        boolean canInstallPackages = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            canInstallPackages = context.getPackageManager().canRequestPackageInstalls();
        }

        JSObject ret = new JSObject();
        ret.put("versionCode", installedCode);
        ret.put("versionName", installedName);
        ret.put("packageName", context.getPackageName());
        ret.put("canInstallPackages", canInstallPackages);
        ret.put("cachedManifestJson", cachedManifest);
        call.resolve(ret);
    }

    @PluginMethod
    public void clearCachedUpdate(PluginCall call) {
        Context context = getContext();
        SharedPreferences prefs = context.getSharedPreferences(
                MiqatakUpdateCheckWorker.PREFS_NAME,
                Context.MODE_PRIVATE);
        prefs.edit().remove(MiqatakUpdateCheckWorker.KEY_CACHED_MANIFEST).apply();
        call.resolve();
    }

    @PluginMethod
    public void openInstallUnknownAppsSettings(PluginCall call) {
        Context context = getContext();
        boolean opened = false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            try {
                Intent intent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES);
                intent.setData(Uri.parse("package:" + context.getPackageName()));
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                context.startActivity(intent);
                opened = true;
            } catch (Exception ignored) {
                opened = false;
            }
        }
        JSObject ret = new JSObject();
        ret.put("opened", opened);
        call.resolve(ret);
    }

    @PluginMethod
    public void openReleasePage(PluginCall call) {
        String url = call.getString("url", ALLOWED_RELEASE_PREFIX);
        if (url == null || !url.startsWith(ALLOWED_RELEASE_PREFIX)) {
            call.reject("UNTRUSTED_UPDATE_URL");
            return;
        }
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            call.resolve();
        } catch (Exception err) {
            call.reject(err.getMessage() != null ? err.getMessage() : "BROWSER_OPEN_FAILED");
        }
    }

    @PluginMethod
    public void downloadAndInstallUpdate(PluginCall call) {
        final String apkUrl = call.getString("apkUrl", "");
        final String expectedSha256 = call.getString("apkSha256", "").trim().toLowerCase(Locale.US);

        if (apkUrl == null || !apkUrl.startsWith(ALLOWED_APK_PREFIX)) {
            call.reject("UNTRUSTED_APK_URL");
            return;
        }

        final Context context = getContext();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            if (!context.getPackageManager().canRequestPackageInstalls()) {
                JSObject ret = new JSObject();
                ret.put("status", "needs_install_permission");
                call.resolve(ret);
                return;
            }
        }

        executor.execute(() -> {
            File updatesDir = new File(context.getCacheDir(), "updates");
            if (!updatesDir.exists() && !updatesDir.mkdirs()) {
                call.reject("CACHE_DIR_CREATE_FAILED");
                return;
            }

            File apkFile = new File(updatesDir, "miqatak-update.apk");
            if (apkFile.exists()) {
                apkFile.delete();
            }

            HttpURLConnection conn = null;
            try {
                URL currentUrl = URI.create(apkUrl).toURL();
                int redirects = 0;

                // Follow GitHub Release CDN redirects safely (max 5 hops, HTTPS only)
                while (redirects < 5) {
                    if (!"https".equalsIgnoreCase(currentUrl.getProtocol())) {
                        throw new Exception("NON_HTTPS_REDIRECT_BLOCKED");
                    }
                    conn = (HttpURLConnection) currentUrl.openConnection();
                    conn.setInstanceFollowRedirects(false);
                    conn.setConnectTimeout(15000);
                    conn.setReadTimeout(30000);
                    int status = conn.getResponseCode();
                    if (status == HttpURLConnection.HTTP_MOVED_TEMP ||
                            status == HttpURLConnection.HTTP_MOVED_PERM ||
                            status == HttpURLConnection.HTTP_SEE_OTHER ||
                            status == 307 ||
                            status == 308) {
                        String location = conn.getHeaderField("Location");
                        conn.disconnect();
                        if (location == null || location.isEmpty()) {
                            throw new Exception("EMPTY_REDIRECT_LOCATION");
                        }
                        currentUrl = currentUrl.toURI().resolve(location).toURL();
                        redirects++;
                        continue;
                    }
                    break;
                }

                if (conn == null) {
                    throw new Exception("CONNECTION_INIT_FAILED");
                }

                int code = conn.getResponseCode();
                if (code < 200 || code >= 300) {
                    throw new Exception("DOWNLOAD_HTTP_" + code);
                }

                long totalBytes = conn.getContentLengthLong();
                MessageDigest digest = MessageDigest.getInstance("SHA-256");
                byte[] buffer = new byte[16384];
                long downloaded = 0L;
                int lastPercent = -1;

                try (
                        InputStream in = conn.getInputStream();
                        FileOutputStream out = new FileOutputStream(apkFile)) {
                    int read;
                    while ((read = in.read(buffer)) != -1) {
                        out.write(buffer, 0, read);
                        digest.update(buffer, 0, read);
                        downloaded += read;

                        if (totalBytes > 0) {
                            int pct = (int) Math.min(100, (downloaded * 100L) / totalBytes);
                            if (pct != lastPercent) {
                                lastPercent = pct;
                                JSObject evt = new JSObject();
                                evt.put("phase", "downloading");
                                evt.put("percent", pct);
                                evt.put("bytesDownloaded", downloaded);
                                evt.put("totalBytes", totalBytes);
                                notifyListeners("updateDownloadProgress", evt);
                            }
                        }
                    }
                }

                JSObject verifyEvt = new JSObject();
                verifyEvt.put("phase", "verifying");
                verifyEvt.put("percent", 100);
                notifyListeners("updateDownloadProgress", verifyEvt);

                byte[] hashBytes = digest.digest();
                StringBuilder hex = new StringBuilder(hashBytes.length * 2);
                for (byte b : hashBytes) {
                    hex.append(String.format(Locale.US, "%02x", b));
                }
                String actualSha256 = hex.toString();

                if (expectedSha256.length() == 64 && !expectedSha256.equals(actualSha256)) {
                    apkFile.delete();
                    call.reject("SHA256_MISMATCH");
                    return;
                }

                Uri apkUri = FileProvider.getUriForFile(
                        context,
                        context.getPackageName() + ".fileprovider",
                        apkFile);

                Intent installIntent = new Intent(Intent.ACTION_VIEW);
                installIntent.setDataAndType(
                        apkUri,
                        "application/vnd.android.package-archive");
                installIntent.addFlags(
                        Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                context.startActivity(installIntent);

                JSObject ret = new JSObject();
                ret.put("status", "installer_launched");
                ret.put("sha256", actualSha256);
                call.resolve(ret);
            } catch (Exception err) {
                if (apkFile.exists()) {
                    apkFile.delete();
                }
                call.reject(err.getMessage() != null ? err.getMessage() : "DOWNLOAD_FAILED");
            } finally {
                if (conn != null) {
                    conn.disconnect();
                }
            }
        });
    }
}
