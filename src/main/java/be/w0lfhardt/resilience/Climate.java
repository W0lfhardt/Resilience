package be.w0lfhardt.resilience;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.*;

/**
 * Deterministic aggregation of daily observations. No forecasts, persistence or network access.
 * All thresholds are descriptive indicators of the supplied dataset.
 */
public final class Climate {
    public static final String HEADER = "location,date,tmax_c,precipitation_mm,source";
    public record Observation(String location, LocalDate date, double high, double rainfall, String source) {}
    public record Summary(String location, int observations, LocalDate start, LocalDate end,
                          double meanHigh, int hotDays, double rainfall, int dryDays, List<String> sources) {}
    private record ObservationKey(String location, LocalDate date) {}

    private Climate() {}

    /**
     * Validates the restricted five-column CSV and groups observations by location.
     * Duplicate dates within a location are rejected to prevent biased counts and totals.
     *
     * @param csv observation data with the required header
     * @return summaries sorted by location, with explicit dates and source labels
     * @throws IllegalArgumentException when the dataset violates the input contract
     */
    public static List<Summary> summarize(String csv) {
        if (csv == null || csv.isBlank()) throw new IllegalArgumentException("CSV data is required.");
        String[] lines = csv.replace("\r\n", "\n").split("\n");
        if (!lines[0].strip().equals(HEADER)) throw new IllegalArgumentException("Expected header: " + HEADER);
        var groups = new TreeMap<String, List<Observation>>();
        var seen = new HashSet<ObservationKey>();
        for (int i = 1; i < lines.length; i++) {
            if (lines[i].isBlank()) continue;
            try {
                String[] parts = lines[i].split(",", -1);
                if (parts.length != 5) throw new IllegalArgumentException("Exactly five columns are required (no quoted commas).");
                String location = required(parts[0]), source = required(parts[4]);
                LocalDate date = LocalDate.parse(parts[1].strip());
                double high = Double.parseDouble(parts[2].strip()), rain = Double.parseDouble(parts[3].strip());
                if (!Double.isFinite(high) || high < -100 || high > 70 || !Double.isFinite(rain) || rain < 0 || rain > 3000)
                    throw new IllegalArgumentException("Temperature or precipitation outside supported range.");
                if (!seen.add(new ObservationKey(location, date))) throw new IllegalArgumentException("Duplicate location/date.");
                groups.computeIfAbsent(location, ignored -> new ArrayList<>()).add(new Observation(location, date, high, rain, source));
                if (seen.size() > 10000) throw new IllegalArgumentException("At most 10,000 observations.");
            } catch (IllegalArgumentException | DateTimeParseException e) {
                throw new IllegalArgumentException("Line " + (i + 1) + ": " + e.getMessage());
            }
        }
        if (groups.isEmpty()) throw new IllegalArgumentException("At least one observation is required.");
        return groups.entrySet().stream().map(entry -> {
            List<Observation> rows = entry.getValue();
            rows.sort(Comparator.comparing(Observation::date));
            return new Summary(entry.getKey(), rows.size(), rows.getFirst().date(), rows.getLast().date(),
                rows.stream().mapToDouble(Observation::high).average().orElseThrow(),
                (int) rows.stream().filter(r -> r.high() >= 30).count(),
                rows.stream().mapToDouble(Observation::rainfall).sum(),
                (int) rows.stream().filter(r -> r.rainfall() < 1).count(),
                rows.stream().map(Observation::source).distinct().sorted().toList());
        }).toList();
    }

    private static String required(String value) {
        String result = value.strip();
        if (result.isEmpty() || result.length() > 150) throw new IllegalArgumentException("Location and source must contain 1–150 characters.");
        return result;
    }
}
