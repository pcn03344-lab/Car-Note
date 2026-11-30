package app.chagonote.mobile;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Matrix;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

public final class MainActivity extends Activity {
    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + ASSET_HOST + "/index.html";
    private static final int OPEN_BACKUP = 100;
    private static final int SAVE_EXPORT = 101;
    private static final int OPEN_PHOTO = 102;
    private static final int MAX_BACKUP_BYTES = 24 * 1024 * 1024;
    private static final int MAX_PHOTO_BYTES = 110000;

    private WebView web;
    private boolean pickingBackup;
    private byte[] pendingExport;
    private boolean fileOperation;
    private boolean pageReady;
    private String pendingBackup;
    private String photoVehicle;
    private String pendingPhotoScript;

    @Override
    public void onCreate(Bundle instanceState) {
        super.onCreate(instanceState);
        photoVehicle = instanceState == null ? null : instanceState.getString("photoVehicle");
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(245, 246, 243));

        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setBlockNetworkLoads(true);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);

        web.setWebViewClient(new BundledPages());
        web.addJavascriptInterface(new FileExports(), "GarageFiles");
        web.addJavascriptInterface(new NativeDataStore(this), "GarageStorage");
        web.addJavascriptInterface(new DeviceFeatures(), "GarageDevice");
        setContentView(web);
        web.loadUrl(START_URL);
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        state.putString("photoVehicle",photoVehicle);
    }

    private static boolean isBundled(Uri uri) {
        return "https".equals(uri.getScheme()) && ASSET_HOST.equals(uri.getHost())
                && uri.getPort() == -1 && uri.getUserInfo() == null;
    }

    private final class BundledPages extends WebViewClient {
        @Override
        public void onPageFinished(WebView view, String url) {
            pageReady = isBundled(Uri.parse(url));
            showBackupReview();
            showVehiclePhoto();
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            String path = uri.getPath();
            if (!isBundled(uri) || !"GET".equals(request.getMethod()) || path == null) {
                return responseError(403, "Forbidden");
            }

            String mime;
            switch (path) {
                case "/index.html":
                    mime = "text/html";
                    break;
                case "/app.js":
                case "/platform.js":
                case "/storage.js":
                case "/vehicle-catalog.js":
                case "/vehicle-photos.js":
                    mime = "text/javascript";
                    break;
                case "/style.css":
                    mime = "text/css";
                    break;
                case "/icon.svg":
                    mime = "image/svg+xml";
                    break;
                case "/assets/gv70.webp":
                case "/assets/rebel.webp":
                case "/assets/garage.webp":
                    mime = "image/webp";
                    break;
                default:
                    if (!path.matches("/assets/models/[a-f0-9]{16}\\.webp")) return responseError(404,"Not Found");
                    mime = "image/webp";
            }

            Map<String, String> headers = new HashMap<>();
            headers.put("Cache-Control", "no-store");
            headers.put("X-Content-Type-Options", "nosniff");
            if ("text/html".equals(mime)) {
                headers.put("Content-Security-Policy", "default-src 'self'; script-src 'self'; "
                        + "style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; "
                        + "frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'");
            }
            try {
                String charset = mime.equals("image/webp") ? null : "UTF-8";
                return new WebResourceResponse(mime, charset, 200, "OK", headers,
                        getAssets().open("web" + path));
            } catch (IOException error) {
                return responseError(404, "Not Found");
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (isBundled(uri) && "/index.html".equals(uri.getPath())) {
                return false;
            }
            String host = uri.getHost();
            String path = uri.getPath() == null ? "" : uri.getPath();
            boolean source = "www.honda.co.jp".equals(host) || "ownersmanual.genesis.com".equals(host)
                    || "webom.hondamotopub.com".equals(host)
                    || ("commons.wikimedia.org".equals(host) && path.startsWith("/wiki/File:"))
                    || ("creativecommons.org".equals(host) && (path.startsWith("/licenses/") || path.startsWith("/publicdomain/")));
            if (request.isForMainFrame() && request.hasGesture() && "https".equals(uri.getScheme())
                    && uri.getUserInfo() == null && uri.getPort() == -1 && source) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (ActivityNotFoundException error) {
                    tell("제조사 자료를 열 수 있는 앱이 없습니다.");
                }
            }
            return true;
        }
    }

    private static WebResourceResponse responseError(int code, String reason) {
        return new WebResourceResponse("text/plain", "UTF-8", code, reason, null,
                new ByteArrayInputStream(reason.getBytes(StandardCharsets.UTF_8)));
    }

    private final class FileExports {
        @JavascriptInterface
        public void openBackup() {
            runOnUiThread(() -> chooseBackup());
        }

        @JavascriptInterface
        public void choosePhoto(String vehicleId) {
            if (vehicleId == null || !vehicleId.matches("[a-zA-Z0-9-]{1,80}")) return;
            runOnUiThread(() -> chooseVehiclePhoto(vehicleId));
        }

        @JavascriptInterface
        public void save(String data, String filename) {
            if (data == null || filename == null || !filename.matches(
                    "garage-(backup-[0-9]{4}-[0-9]{2}-[0-9]{2}\\.json|records-[0-9]{4}-[0-9]{2}-[0-9]{2}\\.csv)")) {
                runOnUiThread(() -> tell("파일 이름을 확인해 주세요."));
                return;
            }
            byte[] bytes = data.getBytes(StandardCharsets.UTF_8);
            runOnUiThread(() -> chooseExportLocation(bytes, filename));
        }
    }

    private boolean canChooseFile() {
        return !isFinishing() && !isDestroyed() && !pickingBackup && pendingExport == null
                && photoVehicle == null && !fileOperation;
    }

    private void chooseBackup() {
        if (!canChooseFile()) return;
        Intent picker = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        picker.addCategory(Intent.CATEGORY_OPENABLE);
        picker.setType("*/*");
        pickingBackup = true;
        try {
            startActivityForResult(picker, OPEN_BACKUP);
        } catch (ActivityNotFoundException error) {
            pickingBackup = false;
            tell("파일 선택 화면을 열 수 없습니다.");
        }
    }

    private void chooseExportLocation(byte[] bytes, String filename) {
        if (!canChooseFile()) return;
        Intent picker = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        picker.addCategory(Intent.CATEGORY_OPENABLE);
        picker.setType(filename.endsWith(".json") ? "application/json" : "text/csv");
        picker.putExtra(Intent.EXTRA_TITLE, filename);
        pendingExport = bytes;
        try {
            startActivityForResult(picker, SAVE_EXPORT);
        } catch (ActivityNotFoundException error) {
            pendingExport = null;
            tell("파일 저장 화면을 열 수 없습니다.");
        }
    }

    private void chooseVehiclePhoto(String vehicleId) {
        if (!canChooseFile()) return;
        Intent picker = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        picker.addCategory(Intent.CATEGORY_OPENABLE);
        picker.setType("image/*");
        photoVehicle = vehicleId;
        try {
            startActivityForResult(picker,OPEN_PHOTO);
        } catch (ActivityNotFoundException error) {
            photoVehicle = null;
            tell("사진 선택 화면을 열 수 없습니다.");
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        Uri uri = resultCode == RESULT_OK && data != null ? data.getData() : null;
        if (requestCode == OPEN_PHOTO) {
            String vehicleId = photoVehicle;
            photoVehicle = null;
            if (vehicleId == null || uri == null || !"content".equals(uri.getScheme())) return;
            fileOperation = true;
            new Thread(() -> readVehiclePhoto(uri,vehicleId),"garage-vehicle-photo").start();
            return;
        }
        if (requestCode == OPEN_BACKUP) {
            pickingBackup = false;
            if (uri == null || !"content".equals(uri.getScheme())) return;
            fileOperation = true;
            new Thread(() -> readBackup(uri), "garage-backup-import").start();
            return;
        }
        if (requestCode == SAVE_EXPORT) {
            byte[] bytes = pendingExport;
            pendingExport = null;
            if (bytes == null || uri == null || !"content".equals(uri.getScheme())) return;
            fileOperation = true;
            new Thread(() -> writeExport(uri, bytes), "garage-file-export").start();
        }
    }

    private void readVehiclePhoto(Uri uri,String vehicleId) {
        String photo;
        try {
            byte[] jpeg = makeVehiclePhoto(uri);
            photo = "data:image/jpeg;base64," + Base64.encodeToString(jpeg,Base64.NO_WRAP);
        } catch (IOException | RuntimeException error) {
            fileFinished("선택한 차량 사진을 읽을 수 없습니다.");
            return;
        }
        runOnUiThread(() -> {
            fileOperation = false;
            if (isFinishing() || isDestroyed()) return;
            pendingPhotoScript = "window.applyGaragePhoto(" + JSONObject.quote(vehicleId) + "," + JSONObject.quote(photo) + ")";
            showVehiclePhoto();
        });
    }

    private void showVehiclePhoto() {
        if (!pageReady || pendingPhotoScript == null || isFinishing() || isDestroyed()) return;
        String script = pendingPhotoScript;
        pendingPhotoScript = null;
        web.evaluateJavascript(script,null);
    }

    private byte[] makeVehiclePhoto(Uri uri) throws IOException {
        BitmapFactory.Options options = new BitmapFactory.Options();
        options.inJustDecodeBounds = true;
        try (InputStream stream = getContentResolver().openInputStream(uri)) {
            BitmapFactory.decodeStream(stream,null,options);
        }
        int side = Math.max(options.outWidth,options.outHeight);
        if (side <= 0) throw new IOException("Invalid image");
        options.inJustDecodeBounds = false;
        options.inSampleSize = 1;
        while (side / options.inSampleSize > 1440) options.inSampleSize *= 2;
        Bitmap input;
        try (InputStream stream = getContentResolver().openInputStream(uri)) {
            input = BitmapFactory.decodeStream(stream,null,options);
        }
        if (input == null) throw new IOException("Invalid image");
        Bitmap photo = input;
        try {
            Matrix transform = photoOrientation(uri);
            float scale = Math.min(1f,720f / Math.max(input.getWidth(),input.getHeight()));
            transform.postScale(scale,scale);
            if (!transform.isIdentity()) {
                photo = Bitmap.createBitmap(input,0,0,input.getWidth(),input.getHeight(),transform,true);
            }
            ByteArrayOutputStream encoded = new ByteArrayOutputStream();
            for (int quality = 85; quality >= 25; quality -= 10) {
                encoded.reset();
                if (photo.compress(Bitmap.CompressFormat.JPEG,quality,encoded)
                        && encoded.size() <= MAX_PHOTO_BYTES) return encoded.toByteArray();
            }
            throw new IOException("Image too large");
        } finally {
            if (photo != input) photo.recycle();
            input.recycle();
        }
    }

    private Matrix photoOrientation(Uri uri) {
        Matrix transform = new Matrix();
        try (InputStream stream = getContentResolver().openInputStream(uri)) {
            if (stream == null) return transform;
            int orientation = new ExifInterface(stream).getAttributeInt(
                    ExifInterface.TAG_ORIENTATION,ExifInterface.ORIENTATION_NORMAL);
            switch (orientation) {
                case ExifInterface.ORIENTATION_FLIP_HORIZONTAL: transform.setScale(-1,1); break;
                case ExifInterface.ORIENTATION_FLIP_VERTICAL: transform.setScale(1,-1); break;
                case ExifInterface.ORIENTATION_ROTATE_90: transform.setRotate(90); break;
                case ExifInterface.ORIENTATION_ROTATE_180: transform.setRotate(180); break;
                case ExifInterface.ORIENTATION_ROTATE_270: transform.setRotate(270); break;
                case ExifInterface.ORIENTATION_TRANSPOSE: transform.setRotate(90); transform.postScale(-1,1); break;
                case ExifInterface.ORIENTATION_TRANSVERSE: transform.setRotate(270); transform.postScale(-1,1); break;
                default: break;
            }
        } catch (IOException ignored) {
            // Formats without Exif use the pixel orientation.
        }
        return transform;
    }

    private void readBackup(Uri uri) {
        String json;
        try (InputStream stream = getContentResolver().openInputStream(uri);
                ByteArrayOutputStream contents = new ByteArrayOutputStream()) {
            if (stream == null) throw new IOException("No document stream");
            byte[] buffer = new byte[8192];
            for (int count; (count = stream.read(buffer)) != -1;) {
                if (contents.size() + count > MAX_BACKUP_BYTES) throw new IOException("Backup exceeds storage capacity");
                contents.write(buffer, 0, count);
            }
            json = new String(contents.toByteArray(), StandardCharsets.UTF_8);
        } catch (IOException | RuntimeException error) {
            fileFinished("JSON 백업 파일을 읽을 수 없습니다.");
            return;
        }
        runOnUiThread(() -> {
            fileOperation = false;
            if (isFinishing() || isDestroyed()) return;
            pendingBackup = json;
            showBackupReview();
        });
    }

    private void showBackupReview() {
        if (!pageReady || pendingBackup == null || isFinishing() || isDestroyed()) return;
        String argument = JSONObject.quote(pendingBackup).replace("\u2028","\\u2028").replace("\u2029","\\u2029");
        pendingBackup = null;
        web.evaluateJavascript("window.reviewGarageBackup(" + argument + ")", null);
    }

    private void writeExport(Uri uri, byte[] bytes) {
        try (OutputStream stream = getContentResolver().openOutputStream(uri, "wt")) {
            if (stream == null) throw new IOException("No document stream");
            stream.write(bytes);
        } catch (IOException | RuntimeException error) {
            fileFinished("파일 저장에 실패했습니다.");
            return;
        }
        fileFinished("파일을 저장했습니다.");
    }

    private void fileFinished(String message) {
        runOnUiThread(() -> {
            fileOperation = false;
            if (!isFinishing() && !isDestroyed()) tell(message);
        });
    }

    private void tell(String message) {
        Toast.makeText(this, message, Toast.LENGTH_SHORT).show();
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(function(){var dialog=document.getElementById('editor');"
                + "if(dialog&&dialog.open){closeDialog();return true;}return false;})()", handled -> {
            if (isFinishing() || isDestroyed() || "true".equals(handled)) return;
            if (web.canGoBack()) web.goBack();
            else MainActivity.super.onBackPressed();
        });
    }

    @Override
    protected void onDestroy() {
        ViewGroup parent = (ViewGroup) web.getParent();
        if (parent != null) parent.removeView(web);
        web.removeJavascriptInterface("GarageFiles");
        web.removeJavascriptInterface("GarageStorage");
        web.removeJavascriptInterface("GarageDevice");
        web.destroy();
        super.onDestroy();
    }
}
