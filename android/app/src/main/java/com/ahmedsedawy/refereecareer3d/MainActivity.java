package com.ahmedsedawy.refereecareer3d;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import java.io.*;
import java.util.*;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String INDEX = "https://" + HOST + "/game/game.html";
    private static final int PICK = 77;
    private ValueCallback<Uri[]> picker;
    private WebView game;
    private boolean immersive = true;
    private String shell;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        orient(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE);
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(
                getAssets().open("shell.js"), "UTF-8"))) {
            StringBuilder script = new StringBuilder();
            String line;
            while ((line=reader.readLine())!=null) script.append(line).append('\n');
            shell=script.toString();
        } catch (IOException ex) { throw new IllegalStateException(ex); }

        game=new WebView(this);
        game.setBackgroundColor(Color.rgb(18,56,99));
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setHorizontalScrollBarEnabled(false);
        game.setVerticalScrollBarEnabled(false);
        WebSettings prefs=game.getSettings();
        prefs.setJavaScriptEnabled(true);
        prefs.setDomStorageEnabled(true);
        prefs.setAllowFileAccess(false);
        prefs.setAllowContentAccess(true);
        prefs.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        prefs.setMediaPlaybackRequiresUserGesture(false);
        prefs.setTextZoom(100);
        prefs.setSupportZoom(false);
        prefs.setLoadWithOverviewMode(false);
        prefs.setUseWideViewPort(true);
        game.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                return !INDEX.equals(req.getUrl().toString());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                Uri u=req.getUrl();
                String path=u.getPath();
                if (!"GET".equals(req.getMethod()) || !"https".equals(u.getScheme()) ||
                        !HOST.equals(u.getAuthority()) || path==null || !path.startsWith("/game/") ||
                        path.contains("..") || path.indexOf('\\')>=0) return missing();
                try {
                    String type=mime(path);
                    InputStream stream=getAssets().open(path.substring(1));
                    String enc=type.startsWith("text/")||type.equals("application/json")?"utf-8":null;
                    Map<String,String> headers=new HashMap<>();
                    headers.put("Cache-Control","no-store");
                    headers.put("Content-Security-Policy","default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob:; frame-src 'none'; object-src 'none'; base-uri 'none'");
                    return new WebResourceResponse(type,enc,200,"OK",headers,stream);
                } catch(IOException e){ return missing(); }
            }
            @Override public void onPageFinished(WebView v,String url) {
                if(INDEX.equals(url)) v.evaluateJavascript(shell,null);
            }
        });
        game.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onJsPrompt(WebView view,String url,String message,String value,JsPromptResult result){
                if (!INDEX.equals(url)||!"rc-display".equals(message)||value==null) { result.cancel();return true; }
                switch(value){
                    case "show": immersive=false;applyBars();break;
                    case "hide": immersive=true;applyBars();break;
                    case "portrait": orient(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE);break;
                    case "landscape": orient(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE);break;
                    case "auto": orient(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE);break;
                    case "query": break;
                    default: result.cancel();return true;
                }
                result.confirm(immersive?"on":"off");return true;
            }
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> callback,FileChooserParams params){
                if(!INDEX.equals(view.getUrl()))return false;
                if(picker!=null)picker.onReceiveValue(null);
                picker=callback;
                Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("image/*").putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"image/jpeg","image/png","image/webp"});
                for(String accept:params.getAcceptTypes()){
                    if("audio/wav".equals(accept)||".wav".equals(accept)){
                        pick.setType("audio/*").putExtra(Intent.EXTRA_MIME_TYPES,
                                new String[]{"audio/wav","audio/x-wav","audio/wave","audio/vnd.wave"});
                        break;
                    }
                }
                try{ startActivityForResult(pick,PICK); }
                catch(android.content.ActivityNotFoundException ex){picker.onReceiveValue(null);picker=null;}
                return true;
            }
        });
        setContentView(game);
        if(Build.VERSION.SDK_INT>=28){
            WindowManager.LayoutParams lp=getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode=Build.VERSION.SDK_INT>=30?
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS:
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        applyBars();
        game.loadUrl(INDEX);
    }
    private void orient(int value){
        if(getRequestedOrientation()!=value)setRequestedOrientation(value);
    }
    private static WebResourceResponse missing(){
        return new WebResourceResponse("text/plain","utf-8",404,"Not Found",
                Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
    }
    private static String mime(String p){
        if(p.endsWith(".js"))return "text/javascript";
        if(p.endsWith(".html"))return "text/html";
        if(p.endsWith(".css"))return "text/css";
        if(p.endsWith(".json"))return "application/json";
        if(p.endsWith(".svg"))return "image/svg+xml";
        if(p.endsWith(".png"))return "image/png";
        if(p.endsWith(".webp"))return "image/webp";
        if(p.endsWith(".mp3")||p.endsWith(".m2a"))return "audio/mpeg";
        return "application/octet-stream";
    }
    private void applyBars(){
        if(Build.VERSION.SDK_INT>=30){
            getWindow().setDecorFitsSystemWindows(!immersive);
            WindowInsetsController bars=getWindow().getInsetsController();
            if(bars!=null){
                bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                if(immersive)bars.hide(WindowInsets.Type.systemBars());
                else bars.show(WindowInsets.Type.systemBars());
            }
        }else{
            getWindow().getDecorView().setSystemUiVisibility(immersive?
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION|
                View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|
                View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY:0);
        }
    }
    @Override public void onWindowFocusChanged(boolean focused){
        super.onWindowFocusChanged(focused);
        if(focused)applyBars();
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request==PICK && picker!=null){
            Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
            picker.onReceiveValue(uri!=null&&"content".equals(uri.getScheme())?new Uri[]{uri}:null);
            picker=null;
        }
    }
    @Override protected void onPause(){
        game.evaluateJavascript("window.dispatchEvent(new Event('blur'));window.dispatchEvent(new Event('pagehide'))",null);
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume(){
        super.onResume();game.onResume();applyBars();
    }
    @Override public void onBackPressed(){
        game.evaluateJavascript("(()=>{if(document.body.dataset.mode==='ready'&&!document.querySelector('#opening').inert&&!document.querySelector('.shade:not([hidden]):not(#loading),#fixtures66:not([hidden]),#studio:not([hidden]),#office:not([hidden])'))return true;window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}));return false})()",
            result->{if("true".equals(result))moveTaskToBack(true);});
    }
    @Override protected void onDestroy(){
        if(picker!=null)picker.onReceiveValue(null);
        ((ViewGroup)game.getParent()).removeView(game);
        game.destroy();super.onDestroy();
    }
}
