package be.w0lfhardt.resilience;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.time.LocalDate;
import static org.junit.jupiter.api.Assertions.*;

class ClimateJUnitTest {
    private static final String HEADER = Climate.HEADER + "\n";

    @Test
    void calculatesIndicatorsAndPreservesSourceAndCoverage() {
        var summary = Climate.summarize(HEADER + "Coast,2026-07-02,31,0,Station A\n"
                + "Coast,2026-07-01,29,2,Station B").getFirst();
        assertAll(
                () -> assertEquals(2, summary.observations()),
                () -> assertEquals(30.0, summary.meanHigh()),
                () -> assertEquals(1, summary.hotDays()),
                () -> assertEquals(2.0, summary.rainfall()),
                () -> assertEquals(1, summary.dryDays()),
                () -> assertEquals(LocalDate.parse("2026-07-01"), summary.start()),
                () -> assertEquals(2, summary.sources().size()));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "A,2026-07-01,NaN,0,S", "A,2026-07-01,20,-1,S",
            "A,2026-02-30,20,1,S", "A,2026-07-01,20,1,",
            "A,2026-07-01,20,1,S\nA,2026-07-01,21,0,S"
    })
    void rejectsInvalidObservations(String row) {
        assertThrows(IllegalArgumentException.class, () -> Climate.summarize(HEADER + row));
    }

    @Test
    void retainsTheLegacyDomainAndHttpRegressionSuite() throws Exception {
        ClimateTest.main(new String[0]);
    }
}
