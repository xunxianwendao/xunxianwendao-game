package com.wanling.dangpu;

import android.app.Activity;
import android.os.Build;
import android.view.Display;
import android.webkit.JavascriptInterface;

public class DeviceBridge {
    private final Activity activity;

    public DeviceBridge(Activity activity) {
        this.activity = activity;
    }

    @JavascriptInterface
    public String getDeviceModel() {
        return Build.MODEL == null ? "" : Build.MODEL;
    }

    @JavascriptInterface
    public String getDeviceBrand() {
        return Build.BRAND == null ? "" : Build.BRAND;
    }

    @JavascriptInterface
    public String getPlatform() {
        return "android";
    }

    @JavascriptInterface
    public float getRefreshRate() {
        try {
            Display display = activity.getWindowManager().getDefaultDisplay();
            return display.getRefreshRate();
        } catch (Exception err) {
            return 60f;
        }
    }
}
