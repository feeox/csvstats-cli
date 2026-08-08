import test from "node:test";
import assert from "node:assert/strict";
import { parseCsv } from "../src/csv.ts";
import { formatTable, summarize } from "../src/stats.ts";

test("parses quoted fields", () => {
  const table = parseCsv(`name,score
"Ada, A",10
Bob,
`);
  assert.deepEqual(table.header, ["name", "score"]);
  assert.equal(table.rows.length, 2);
  assert.equal(table.rows[0][0], "Ada, A");
});

test("summarizes nulls and numeric bounds", () => {
  const table = parseCsv(`id,score
1,10
2,
3,7
`);
  const [id, score] = summarize(table);
  assert.equal(id.kind, "number");
  assert.equal(id.nulls, 0);
  assert.equal(score.nulls, 1);
  assert.equal(score.min, "7");
  assert.equal(score.max, "10");
});

test("uses text bounds for mixed columns", () => {
  const table = parseCsv(`name
z
Ada
m
`);
  const [name] = summarize(table);
  assert.equal(name.kind, "text");
  assert.equal(name.min, "Ada");
  assert.equal(name.max, "z");
});

test("formats a table", () => {
  const table = parseCsv(`a,b
1,
`);
  const output = formatTable(summarize(table));
  assert.match(output, /^column\s+count/);
  assert.match(output, /a\s+1\s+0/);
});
