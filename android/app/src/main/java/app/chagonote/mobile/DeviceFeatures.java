package app.chagonote.mobile;

import android.webkit.JavascriptInterface;

/**
 * GPS / Bluetooth / background notifications are implemented and verified here
 * when requested. Returning false keeps the shared UI from presenting fake data.
 */
public final class DeviceFeatures {
    @JavascriptInterface
    public String capabilities() {
        return "{\"gps\":false,\"bluetooth\":false,\"notifications\":false}";
    }
}
