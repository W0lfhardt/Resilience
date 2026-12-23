package be.w0lfhardt.resilience;

import com.sun.net.httpserver.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.Executors;

public final class Server {
    private static final int MAX_BYTES = 1_000_000;
    private Server() {}

    public static HttpServer start(int port) throws IOException {
        var server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), port), 0);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        server.createContext("/api/compare", exchange -> {
            try (exchange) {
                if (!exchange.getRequestURI().getPath().equals("/api/compare")) { respond(exchange, 404, "application/json", "{\"error\":\"Not found\"}"); return; }
                if (!exchange.getRequestMethod().equals("POST")) { exchange.getResponseHeaders().set("Allow","POST"); respond(exchange,405,"application/json","{\"error\":\"POST required\"}"); return; }
                byte[] bytes = exchange.getRequestBody().readNBytes(MAX_BYTES + 1);
                if (bytes.length > MAX_BYTES) { respond(exchange,413,"application/json","{\"error\":\"CSV exceeds 1 MB\"}"); return; }
                try { respond(exchange,200,"application/json",json(Climate.summarize(new String(bytes,StandardCharsets.UTF_8)))); }
                catch (IllegalArgumentException ex) { respond(exchange,400,"application/json","{\"error\":" + quote(ex.getMessage()) + "}"); }
            }
        });
        server.createContext("/", exchange -> {
            try (exchange) {
                if (!exchange.getRequestMethod().equals("GET")) { respond(exchange,405,"text/plain","GET required"); return; }
                String path = exchange.getRequestURI().getPath();
                String file = switch(path) { case "/", "/index.html" -> "index.html"; case "/app.js" -> "app.js"; case "/style.css" -> "style.css"; default -> null; };
                if (file == null) { respond(exchange,404,"text/plain","Not found"); return; }
                try (var input = Server.class.getResourceAsStream("/web/" + file)) {
                    if (input == null) { respond(exchange,500,"text/plain","Missing application resource"); return; }
                    String type = file.endsWith(".js") ? "text/javascript" : file.endsWith(".css") ? "text/css" : "text/html";
                    respond(exchange,200,type,new String(input.readAllBytes(),StandardCharsets.UTF_8));
                }
            }
        });
        server.start();
        return server;
    }

    private static String json(List<Climate.Summary> summaries) {
        return "[" + String.join(",", summaries.stream().map(s -> "{\"location\":" + quote(s.location())
          + ",\"observations\":" + s.observations() + ",\"start\":" + quote(s.start().toString()) + ",\"end\":" + quote(s.end().toString())
          + ",\"meanHigh\":" + s.meanHigh() + ",\"hotDays\":" + s.hotDays() + ",\"rainfall\":" + s.rainfall()
          + ",\"dryDays\":" + s.dryDays() + ",\"sources\":[" + String.join(",", s.sources().stream().map(Server::quote).toList()) + "]}").toList()) + "]";
    }
    private static String quote(String value) {
        var escaped = new StringBuilder("\"");
        for (char c : value.toCharArray()) {
            switch(c) {
                case '"' -> escaped.append("\\\"");
                case '\\' -> escaped.append("\\\\");
                default -> { if (c < 32) escaped.append(String.format("\\u%04x",(int)c)); else escaped.append(c); }
            }
        }
        return escaped.append('"').toString();
    }
    private static void respond(HttpExchange e, int status, String type, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        var headers = e.getResponseHeaders();
        headers.set("Content-Type",type + "; charset=utf-8");
        headers.set("X-Content-Type-Options","nosniff");
        headers.set("Cache-Control","no-store");
        headers.set("Content-Security-Policy","default-src 'self'; style-src 'self'; script-src 'self'; frame-ancestors 'none'");
        e.sendResponseHeaders(status,bytes.length);
        e.getResponseBody().write(bytes);
    }
    public static void main(String[] args) throws IOException {
        int port = args.length == 0 ? 8080 : Integer.parseInt(args[0]);
        var server = start(port);
        Runtime.getRuntime().addShutdownHook(new Thread(() -> server.stop(0)));
        System.out.println("Resilience: http://localhost:" + server.getAddress().getPort());
    }
}
