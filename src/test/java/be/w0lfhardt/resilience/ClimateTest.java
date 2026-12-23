package be.w0lfhardt.resilience;
import java.net.*;
import java.net.http.*;
import java.time.LocalDate;

public class ClimateTest {
    private static final String HEADER=Climate.HEADER+"\n";
    private static int assertions;
    static void check(boolean condition){assertions++;if(!condition)throw new AssertionError("Assertion "+assertions);}
    static void invalid(String csv){try{Climate.summarize(csv);throw new AssertionError("Expected validation failure");}catch(IllegalArgumentException e){check(true);}}
    public static void main(String[] args) throws Exception {
        String csv=HEADER+"B,2026-07-02,31,0,Source 1\nB,2026-07-01,29,2,Source 2\nA,2026-07-01,20,1,Source 1";
        var results=Climate.summarize(csv);
        check(results.size()==2);check(results.getFirst().location().equals("A"));
        var b=results.get(1);check(b.observations()==2);check(b.meanHigh()==30);check(b.hotDays()==1);check(b.dryDays()==1);check(b.rainfall()==2);check(b.start().equals(LocalDate.parse("2026-07-01")));check(b.sources().size()==2);
        invalid("");invalid(HEADER);invalid("bad\n");invalid(HEADER+"B,2026-07-01,NaN,0,S");invalid(HEADER+"B,2026-07-01,30,-1,S");invalid(HEADER+"B,bad,30,1,S");invalid(HEADER+"B,2026-07-01,30,1,S\nB,2026-07-01,30,1,S");invalid(HEADER+"B,2026-07-01,30,1,");
        var server=Server.start(0);
        try{
            var client=HttpClient.newHttpClient();String base="http://localhost:"+server.getAddress().getPort();
            var response=client.send(HttpRequest.newBuilder(URI.create(base+"/api/compare")).POST(HttpRequest.BodyPublishers.ofString(csv)).build(),HttpResponse.BodyHandlers.ofString());
            check(response.statusCode()==200);check(response.body().contains("\"hotDays\":1"));
            response=client.send(HttpRequest.newBuilder(URI.create(base+"/api/compare")).POST(HttpRequest.BodyPublishers.ofString("bad")).build(),HttpResponse.BodyHandlers.ofString());check(response.statusCode()==400);
            response=client.send(HttpRequest.newBuilder(URI.create(base+"/")).build(),HttpResponse.BodyHandlers.ofString());check(response.statusCode()==200);check(response.body().contains("Compare local climate observations"));
            response=client.send(HttpRequest.newBuilder(URI.create(base+"/api/compare")).build(),HttpResponse.BodyHandlers.ofString());check(response.statusCode()==405);
            response=client.send(HttpRequest.newBuilder(URI.create(base+"/not-found")).build(),HttpResponse.BodyHandlers.ofString());check(response.statusCode()==404);
        }finally{server.stop(0);}
        System.out.println("Passed "+assertions+" checks.");
    }
}
