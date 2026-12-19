package com.pete.yomi;

import android.app.Activity;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

public class MainActivity extends Activity {
  static final String HOST = "appassets.androidplatform.net";
  static final String START = "https://" + HOST + "/www/index.html";
  WebView web;

  static String mime(String p) {
    p = p.toLowerCase(Locale.US);
    if (p.endsWith(".html")) return "text/html";
    if (p.endsWith(".js") || p.endsWith(".mjs")) return "application/javascript";
    if (p.endsWith(".json")) return "application/json";
    if (p.endsWith(".css")) return "text/css";
    if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
    if (p.endsWith(".png")) return "image/png";
    if (p.endsWith(".webp")) return "image/webp";
    if (p.endsWith(".svg")) return "image/svg+xml";
    if (p.endsWith(".mp3")) return "audio/mpeg";
    if (p.endsWith(".ogg")) return "audio/ogg";
    if (p.endsWith(".mp4")) return "video/mp4";
    return "application/octet-stream";
  }

  WebResourceResponse serve(WebResourceRequest req) {
    Uri u = req.getUrl();
    String path = u.getPath();
    if (!HOST.equals(u.getHost()) || path == null || !path.startsWith("/www/") || path.contains("..")) return null;
    String a = path.substring(1);
    String m = mime(a);
    String enc = (m.startsWith("text/") || m.endsWith("javascript") || m.endsWith("json") || m.endsWith("svg+xml")) ? "utf-8" : null;
    Map<String, String> h = new HashMap<String, String>();
    h.put("Access-Control-Allow-Origin", "*");
    h.put("Cache-Control", m.startsWith("video/") || m.startsWith("audio/") ? "public, max-age=3600" : "no-cache");
    h.put("Accept-Ranges", "bytes");
    try {
      InputStream in = getAssets().open(a);
      ByteArrayOutputStream bo = new ByteArrayOutputStream();
      byte[] buf = new byte[65536];
      int n;
      while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
      in.close();
      byte[] data = bo.toByteArray();
      int total = data.length;

      String range = null;
      Map<String, String> reqHeaders = req.getRequestHeaders();
      if (reqHeaders != null) {
        for (Map.Entry<String, String> entry : reqHeaders.entrySet()) {
          if ("range".equalsIgnoreCase(entry.getKey())) {
            range = entry.getValue();
            break;
          }
        }
      }
      if (range != null && range.startsWith("bytes=") && total > 0) {
        try {
          String spec = range.substring(6).split(",")[0].trim();
          int dash = spec.indexOf('-');
          int start = 0;
          int end = total - 1;
          if (dash >= 0) {
            String sStart = spec.substring(0, dash).trim();
            String sEnd = spec.substring(dash + 1).trim();
            if (sStart.length() == 0 && sEnd.length() > 0) {
              int suffix = Integer.parseInt(sEnd);
              start = Math.max(0, total - suffix);
              end = total - 1;
            } else {
              if (sStart.length() > 0) start = Integer.parseInt(sStart);
              if (sEnd.length() > 0) end = Math.min(total - 1, Integer.parseInt(sEnd));
            }
          }
          if (start >= 0 && start < total && end >= start) {
            int len = end - start + 1;
            h.put("Content-Range", "bytes " + start + "-" + end + "/" + total);
            h.put("Content-Length", String.valueOf(len));
            return new WebResourceResponse(m, enc, 206, "Partial Content", h, new ByteArrayInputStream(data, start, len));
          }
        } catch (Exception ignored) {
          // Fall back to full 200 OK instead of failing with 404
        }
      }

      h.put("Content-Length", String.valueOf(total));
      return new WebResourceResponse(m, enc, 200, "OK", h, new ByteArrayInputStream(data));
    } catch (Exception e) {
      return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, new ByteArrayInputStream(new byte[0]));
    }
  }

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    getWindow().setStatusBarColor(Color.BLACK);
    getWindow().setNavigationBarColor(Color.BLACK);
    if (Build.VERSION.SDK_INT >= 28) {
      getWindow().getAttributes().layoutInDisplayCutoutMode =
        WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
    }
    web = new WebView(this);
    web.setBackgroundColor(Color.parseColor("#040506"));
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.setVerticalScrollBarEnabled(false);
    web.setHorizontalScrollBarEnabled(false);
    web.setLongClickable(false);
    web.setHapticFeedbackEnabled(false);

    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(true);
    s.setUseWideViewPort(true);
    s.setLoadWithOverviewMode(true);
    s.setBuiltInZoomControls(false);
    s.setDisplayZoomControls(false);
    s.setMediaPlaybackRequiresUserGesture(false);

    web.setWebChromeClient(new WebChromeClient() {
      @Override public Bitmap getDefaultVideoPoster() {
        return Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888);
      }
    });

    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return serve(r); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
    });
    setContentView(web);
    hideBars();
    web.loadUrl(START);
  }

  void hideBars() {
    getWindow().getDecorView().setSystemUiVisibility(
      View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN |
      View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
      View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
  }

  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) hideBars(); }
  @Override protected void onPause() { super.onPause(); if (web != null) web.evaluateJavascript("window.YomiAudio && window.YomiAudio.pauseAll()", null); }
  @Override protected void onResume() { super.onResume(); hideBars(); if (web != null) web.evaluateJavascript("window.YomiAudio && window.YomiAudio.resumeAll()", null); }
  @Override public void onBackPressed() { }
}
