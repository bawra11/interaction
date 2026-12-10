package com.bawra11.receipt;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.NetworkInterface;
import java.net.Socket;
import java.net.SocketTimeoutException;
import java.util.Collections;
import java.util.Set;
import java.util.TreeSet;
import java.util.concurrent.ConcurrentSkipListSet;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import org.json.JSONObject;

/** One screen: the Receipt Press page, packed inside the app, plus the two things a browser won't do. */
public class MainActivity extends Activity {
    private static final String HOST = "receipt.local";
    private static final int PORT = 9100;
    private WebView web;

    @Override
    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        web = new WebView(this);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        web.addJavascriptInterface(new Printer(), "ReceiptPrinter");
        web.setWebViewClient(new Packed());
        setContentView(web);
        web.loadUrl("https://" + HOST + "/receipt-app/");
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    /** Serves the page from inside the app and refuses everything else, so only our own code can reach the printer. */
    private class Packed extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (HOST.equals(url.getHost()) && url.getPath() != null) {
                String path = url.getPath();
                if (path.endsWith("/")) path += "index.html";
                path = path.replaceFirst("^/_next/", "/next/"); // Android leaves folders starting with _ out of the app
                try {
                    return new WebResourceResponse(type(path), null, getAssets().open("www" + path));
                } catch (IOException missing) {
                    // falls through
                }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (HOST.equals(url.getHost())) return false;
            if ("https".equals(url.getScheme())) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, url));
                } catch (ActivityNotFoundException noBrowser) {
                    // nothing can open it, so nothing happens
                }
            }
            return true;
        }

        private String type(String path) {
            if (path.endsWith(".html")) return "text/html";
            if (path.endsWith(".js")) return "text/javascript";
            if (path.endsWith(".css")) return "text/css";
            if (path.endsWith(".woff2")) return "font/woff2";
            if (path.endsWith(".svg")) return "image/svg+xml";
            return "application/octet-stream";
        }
    }

    private void tell(String call) {
        runOnUiThread(() -> web.evaluateJavascript(call, null));
    }

    private void printed(boolean ok, String message) {
        tell("window.receiptPrinted && receiptPrinted(" + ok + ", " + JSONObject.quote(message) + ")");
    }

    /** What the page sees as window.ReceiptPrinter. */
    private class Printer {
        @JavascriptInterface
        public void print(String base64, String address) {
            new Thread(() -> send(base64, address)).start();
        }

        @JavascriptInterface
        public void find() {
            new Thread(() -> tell("window.receiptFound && receiptFound(" + JSONObject.quote(String.join(",", scan())) + ")")).start();
        }
    }

    private void send(String base64, String address) {
        ScheduledExecutorService watchdog = Executors.newSingleThreadScheduledExecutor();
        boolean connected = false;
        try (Socket socket = new Socket()) {
            byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
            // The page only ever passes digits and dots, so this never looks anything up on the internet.
            InetAddress printer = InetAddress.getByName(address);
            if (!printer.isSiteLocalAddress()) throw new IllegalArgumentException();
            socket.connect(new InetSocketAddress(printer, PORT), 4000);
            connected = true;
            watchdog.schedule(() -> { socket.close(); return null; }, 20, TimeUnit.SECONDS);
            socket.getOutputStream().write(bytes);
            socket.getOutputStream().flush();
            socket.shutdownOutput();
            // Hanging up too early makes some printers forget everything they were told.
            socket.setSoTimeout(1500);
            try {
                while (socket.getInputStream().read() >= 0) { }
            } catch (SocketTimeoutException quiet) {
                // most printers say nothing back
            }
            printed(true, "Printed. Go get it before somebody reads it.");
        } catch (IllegalArgumentException bad) {
            printed(false, "That isn't an address on your Wi-Fi.");
        } catch (IOException failed) {
            printed(false, connected
                ? "The printer stopped listening halfway. Paper? Power? Feelings?"
                : "Nobody answered at " + address + ". Is the printer on, and on this Wi-Fi?");
        } finally {
            watchdog.shutdownNow();
        }
    }

    /** Tries port 9100 on every address of every Wi-Fi this phone is on. */
    private Set<String> scan() {
        Set<String> found = new ConcurrentSkipListSet<>();
        ExecutorService pool = Executors.newFixedThreadPool(64);
        for (String base : networks()) {
            for (int i = 1; i < 255; i++) {
                String address = base + i;
                pool.execute(() -> {
                    try (Socket socket = new Socket()) {
                        socket.connect(new InetSocketAddress(address, PORT), 700);
                        found.add(address);
                    } catch (IOException nobodyHome) {
                        // next door
                    }
                });
            }
        }
        pool.shutdown();
        try {
            pool.awaitTermination(15, TimeUnit.SECONDS);
        } catch (InterruptedException stop) {
            Thread.currentThread().interrupt();
        }
        pool.shutdownNow();
        return found;
    }

    private Set<String> networks() {
        Set<String> bases = new TreeSet<>();
        try {
            for (NetworkInterface net : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                for (InetAddress a : Collections.list(net.getInetAddresses())) {
                    String text = a.getHostAddress();
                    if (a instanceof Inet4Address && a.isSiteLocalAddress() && text != null) bases.add(text.substring(0, text.lastIndexOf('.') + 1));
                }
            }
        } catch (IOException none) {
            // no network, no printers
        }
        return bases;
    }
}
