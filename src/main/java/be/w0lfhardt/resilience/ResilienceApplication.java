package be.w0lfhardt.resilience;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@SpringBootApplication
public class ResilienceApplication {
    public static void main(String[] args) {
        SpringApplication.run(ResilienceApplication.class, args);
    }
}

@RestController
class ComparisonController {
    @PostMapping(value="/api/compare", consumes="text/csv", produces="application/json")
    ResponseEntity<?> compare(HttpServletRequest request) throws IOException {
        byte[] bytes = request.getInputStream().readNBytes(1_000_001);
        if (bytes.length > 1_000_000) {
            return ResponseEntity.status(413).body(Map.of("error", "CSV exceeds 1 MB"));
        }
        try {
            return ResponseEntity.ok(Climate.summarize(new String(bytes, StandardCharsets.UTF_8)));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}
