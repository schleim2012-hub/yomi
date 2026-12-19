package com.pete.yomi;

import android.app.Activity;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ValueCallback;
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

  WebResourceResponse serve(Uri u) {
    String path = u.getPath();
    if (!HOST.equals(u.getHost()) || path == null || !path.startsWith("/www/") || path.contains("..")) return null;
    String a = path.substring(1);
    String m = mime(a);
    String enc = (m.startsWith("text/") || m.endsWith("javascript") || m.endsWith("json") || m.endsWith("svg+xml")) ? "utf-8" : null;
    Map<String, String> h = new HashMap<String, String>();
    h.put("Access-Control-Allow-Origin", "*");
    h.put("Cache-Control", "no-cache");
    h.put("Accept-Ranges", "bytes");
    try {
      InputStream in = getAssets().open(a);
      ByteArrayOutputStream bo = new ByteArrayOutputStream();
      byte[] buf = new byte[65536];
      int n;
      while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
      in.close();
      byte[] data = bo.toByteArray();
      h.put("Content-Length", String.valueOf(data.length));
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
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(true);
    s.setMediaPlaybackRequiresUserGesture(false);

    // 100% eliminates Android WebView's 1ms default grey play-icon video poster!
    web.setWebChromeClient(new WebChromeClient() {
      @Override public Bitmap getDefaultVideoPoster() {
        return Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888);
      }
    });

    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return serve(r.getUrl()); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
    });
    setContentView(web);
    hideBars();
    if (b != null) web.restoreState(b); else web.loadUrl(START);
  }

  void hideBars() {
    web.setSystemUiVisibility(
      View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
      | View.SYSTEM_UI_FLAG_FULLSCREEN
      | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
      | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
      | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
      | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
    );
  }

  @Override public void onWindowFocusChanged(boolean f) {
    super.onWindowFocusChanged(f);
    if (f) hideBars();
  }

  @Override protected void onPause() {
    super.onPause();
    web.evaluateJavascript("window.saveGame&&saveGame();window.YomiAudio&&YomiAudio.pauseAll();", null);
    web.onPause();
  }

  @Override protected void onResume() {
    super.onResume();
    web.onResume();
    web.evaluateJavascript("window.YomiAudio&&YomiAudio.resumeAll();", null);
  }

  @Override protected void onSaveInstanceState(Bundle o) {
    super.onSaveInstanceState(o);
    web.saveState(o);
  }

  @Override public void onBackPressed() {
    web.evaluateJavascript("window.goBack&&window.goBack()", new ValueCallback<String>() {
      public void onReceiveValue(String v) {
        if (!"true".equals(v)) finish();
      }
    });
  }
}
