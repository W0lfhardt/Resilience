package be.w0lfhardt.resilience;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;

/** HTTP adapter: limits input before delegating to the domain and maps invalid CSV to 400. */
@RestController
class ComparisonController {
    private static final int MAX_BYTES = 1_000_000;

    @PostMapping(value = "/api/compare", consumes = "text/csv", produces = "application/json")
    ResponseEntity<?> compare(HttpServletRequest request) throws IOException {
        // Read one byte beyond the limit; never allocate memory for an unbounded request.
        byte[] bytes = request.getInputStream().readNBytes(MAX_BYTES + 1);
        if (bytes.length > MAX_BYTES) {
            return ResponseEntity.status(413).body(Map.of("error", "CSV exceeds 1 MB"));
        }
        try {
            return ResponseEntity.ok(Climate.summarize(new String(bytes, StandardCharsets.UTF_8)));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}
