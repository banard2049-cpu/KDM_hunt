package com.kdmhunt.hunt;

import android.app.Activity;
import android.view.WindowManager;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import org.json.JSONArray;
import org.json.JSONObject;

/** Foreground-only LAN viewer. No controller API is exposed over HTTP. */
@CapacitorPlugin(name="ShowdownHost")
public class ShowdownHostPlugin extends Plugin {
    private static final Set<String> ASSET_KEYS = new HashSet<>(Arrays.asList("file","activeFile","image","mapImage"));
    private static final Set<String> ASSET_LIST_KEYS = new HashSet<>(Arrays.asList("files","hdFiles"));
    private volatile ServerSocket server;
    private volatile boolean active;
    private volatile byte[] snapshot = "null".getBytes(StandardCharsets.UTF_8);
    private ExecutorService workers;
    private volatile JSArray sharedUrls = new JSArray();

    private static boolean validAssetPath(Object v) {
        if(!(v instanceof String)) return false;
        String s = (String) v;
        if(!s.startsWith("assets/") || s.contains("\\")) return false;
        for(String seg : s.split("/")) if("..".equals(seg)) return false;
        for(int i=0;i<s.length();i++) {
            char c = s.charAt(i);
            if(c < 0x20 || c=='"' || c=='\'' || c=='(' || c==')') return false;
        }
        return true;
    }

    private static boolean validPaths(Object value) {
        if(value instanceof JSONObject) {
            JSONObject obj = (JSONObject) value;
            for(Iterator<String> it = obj.keys(); it.hasNext();) {
                String k = it.next();
                Object v = obj.opt(k);
                if(ASSET_KEYS.contains(k) && v != null && v != JSONObject.NULL && !validAssetPath(v)) return false;
                if(ASSET_LIST_KEYS.contains(k) && v != null && v != JSONObject.NULL) {
                    if(!(v instanceof JSONArray)) return false;
                    JSONArray arr = (JSONArray) v;
                    for(int i=0;i<arr.length();i++) if(!validAssetPath(arr.opt(i))) return false;
                }
                if(!validPaths(v)) return false;
            }
        } else if(value instanceof JSONArray) {
            JSONArray arr = (JSONArray) value;
            for(int i=0;i<arr.length();i++) if(!validPaths(arr.opt(i))) return false;
        }
        return true;
    }

    @PluginMethod public synchronized void start(PluginCall call) {
        stopServer();
        try {
            active = true; snapshot = "null".getBytes(StandardCharsets.UTF_8);
            server = new ServerSocket(0);
            workers = new ThreadPoolExecutor(2, 6, 30, TimeUnit.SECONDS, new ArrayBlockingQueue<>(24));
            final ServerSocket listener = server;
            final ExecutorService pool = workers;
            new Thread(() -> {
                while(!listener.isClosed()) {
                    Socket socket;
                    try { socket = listener.accept(); }
                    catch(IOException ignored) { if(listener.isClosed()) break; continue; }
                    try {
                        socket.setSoTimeout(5000);
                        pool.execute(() -> respond(socket));
                    } catch(Exception ignored) {
                        try { socket.close(); } catch(IOException ignored2) {}
                    }
                }
            }, "kdm-showdown-listener").start();
            JSArray urls = new JSArray();
            Enumeration<NetworkInterface> nets = NetworkInterface.getNetworkInterfaces();
            if(nets != null) while(nets.hasMoreElements()) {
                NetworkInterface net = nets.nextElement(); if(!net.isUp() || net.isLoopback()) continue;
                Enumeration<InetAddress> addresses = net.getInetAddresses();
                while(addresses.hasMoreElements()) {
                    InetAddress addr = addresses.nextElement();
                    if(addr instanceof Inet4Address && !addr.isLoopbackAddress() && !addr.isLinkLocalAddress())
                        urls.put("http://"+addr.getHostAddress()+":"+server.getLocalPort()+"/d/");
                }
            }
            if(urls.length()==0) { stopServer(); call.reject("未找到局域网地址，请连接 Wi-Fi 或开启热点。"); return; }
            sharedUrls=urls;
            Activity act = getActivity();
            if(act!=null) act.runOnUiThread(() -> act.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON));
            JSObject result = new JSObject(); result.put("active",true); result.put("urls",urls); call.resolve(result);
        } catch(Exception e) { stopServer(); call.reject("无法开启第二屏幕："+e.getMessage()); }
    }

    @PluginMethod public void publish(PluginCall call) {
        JSObject s = call.getObject("snapshot");
        Object battleId = s==null ? null : s.opt("battleId");
        Object rev = s==null ? null : s.opt("revision");
        boolean validRev = rev instanceof Number && !(rev instanceof Boolean) && ((Number)rev).doubleValue()==((Number)rev).intValue();
        if(!active || s==null || s.optInt("schemaVersion")!=1 || !(battleId instanceof String) || !validRev || !validPaths(s)) {
            call.reject("无效的决战快照或分享已停止"); return;
        }
        byte[] bytes = s.toString().getBytes(StandardCharsets.UTF_8);
        if(bytes.length>2000000) { call.reject("决战快照过大"); return; }
        snapshot=bytes; call.resolve();
    }
    @PluginMethod public void stop(PluginCall call) { stopServer(); call.resolve(); }
    @PluginMethod public synchronized void status(PluginCall call) { JSObject result=new JSObject();result.put("active",active);result.put("urls",active?sharedUrls:new JSArray());call.resolve(result); }
    private synchronized void stopServer() {
        active=false;
        sharedUrls = new JSArray();
        snapshot = "null".getBytes(StandardCharsets.UTF_8);
        try { if(server!=null)server.close(); } catch(IOException ignored) {}
        server=null;
        if(workers!=null) { workers.shutdownNow(); workers=null; }
        Activity act = getActivity();
        if(act!=null) act.runOnUiThread(() -> act.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON));
    }
    @Override protected void handleOnDestroy() { stopServer(); }
    private String line(InputStream in) throws IOException {
        ByteArrayOutputStream b=new ByteArrayOutputStream(); int c;
        while((c=in.read())!=-1 && c!='\n') { if(b.size()>8192)throw new IOException("Header too long"); if(c!='\r')b.write(c); }
        return b.toString("US-ASCII");
    }
    private void respond(Socket socket) {
        try(Socket connection=socket) {
            InputStream in=connection.getInputStream(); OutputStream out=connection.getOutputStream();
            String[] request=line(in).split(" ");
            if(request.length!=3 || !request[0].equals("GET")) { send(out,405,"text/plain",new byte[0]); return; }
            for(int i=0;i<64;i++) { if(line(in).isEmpty())break; if(i==63)throw new IOException("Too many headers"); }
            String path=URLDecoder.decode(request[1].split("\\?",2)[0],"UTF-8");
            String rest;
            if(!active) { send(out,404,"text/plain",new byte[0]); return; }
            // `/d/` is the fixed short link. `/display/<anything>/` stays valid so
            // a window opened before the shortening keeps refreshing. Redirect paths
            // without a trailing slash so relative asset/state URLs resolve properly.
            if(path.equals("/d")) { sendRedirect(out,"/d/"); return; }
            if(path.startsWith("/d/")) rest=path.substring("/d/".length());
            else if(path.startsWith("/display/")) {
                String tail=path.substring("/display/".length());
                int slash=tail.indexOf('/');
                if(slash<0) { sendRedirect(out,path+"/"); return; }
                rest=tail.substring(slash+1);
            } else { send(out,404,"text/plain",new byte[0]); return; }
            if(rest.startsWith("/"))rest=rest.substring(1);
            if(rest.equals("state")) { send(out,200,"application/json; charset=utf-8",snapshot); return; }
            if(rest.isEmpty())rest="assets/showdown-viewer.html";
            if(!rest.startsWith("assets/") || rest.contains("..") || rest.contains("\\") || rest.indexOf('\0')>=0) { send(out,404,"text/plain",new byte[0]); return; }
            try(InputStream asset=getContext().getAssets().open("public/"+rest)) {
                ByteArrayOutputStream bytes=new ByteArrayOutputStream(); byte[] buffer=new byte[16384]; int count;
                while((count=asset.read(buffer))!=-1)bytes.write(buffer,0,count);
                String type=rest.endsWith(".js")?"application/javascript; charset=utf-8":rest.endsWith(".css")?"text/css; charset=utf-8":rest.endsWith(".html")?"text/html; charset=utf-8":rest.endsWith(".png")?"image/png":rest.endsWith(".webp")?"image/webp":rest.endsWith(".svg")?"image/svg+xml":"image/jpeg";
                send(out,200,type,bytes.toByteArray());
            } catch(FileNotFoundException e) { send(out,404,"text/plain",new byte[0]); }
        } catch(Exception ignored) { /* A disconnected viewer will retry. */ }
    }
    private void sendRedirect(OutputStream out,String location) throws IOException {
        String headers="HTTP/1.1 302 Found\r\nLocation: "+location+"\r\nContent-Length: 0\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n";
        out.write(headers.getBytes(StandardCharsets.US_ASCII)); out.flush();
    }
    private void send(OutputStream out,int status,String type,byte[] body) throws IOException {
        String headers="HTTP/1.1 "+status+(status==200?" OK":" Error")+"\r\nContent-Type: "+type+"\r\nContent-Length: "+body.length+"\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n";
        out.write(headers.getBytes(StandardCharsets.US_ASCII)); out.write(body); out.flush();
    }
}
