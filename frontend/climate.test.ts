import { test } from "node:test";
import assert from "node:assert/strict";
import { summarize, header, sample } from "./src/climate.ts";
test("known synthetic results", () => {
  const [coast, inland] = summarize(sample);
  assert.equal(coast.observations, 6);
  assert.equal(coast.rainfall, 15);
  assert.equal(coast.hotDays, 0);
  assert.equal(coast.dryDays, 3);
  assert.equal(inland.observations, 6);
  assert.equal(inland.hotDays, 5);
  assert.equal(inland.rainfall, 4);
  assert.equal(inland.start, "2026-07-01");
  assert.equal(inland.end, "2026-07-06");
});
test("reject invalid data and duplicates", () => {
  for (const csv of [
    "",
    header,
    header + "\nx,2026-02-30,10,0,s",
    header + "\nx,2026-01-01,NaN,0,s",
    header + "\nx,2026-01-01,20,-1,s",
    header + "\nx,2026-01-01,20,0,s\nx,2026-01-01,21,0,s",
  ])
    assert.throws(() => summarize(csv));
});

import { summaryCsv } from "./src/csv-export.ts";
test("export neutralizes formula-like source and location fields", () => {
  const results = summarize(header + "\n=RISK,2026-01-01,31,2,+FORMULA");
  const csv = summaryCsv(results);
  assert.match(csv, /"'=RISK"/);
  assert.match(csv, /"'\+FORMULA"/);
});
