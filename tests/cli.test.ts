import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { main } from "../src/cli.ts";

function capture() {
  const lines: string[] = [];
  return {
    lines,
    io: {
      out: (line: string) => lines.push(line),
      err: (line: string) => lines.push(`ERR ${line}`),
    },
  };
}

function withCsv(content: string): { dir: string; file: string } {
  const dir = mkdtempSync(join(tmpdir(), "csvstats-"));
  const file = join(dir, "sample.csv");
  writeFileSync(file, content);
  return { dir, file };
}

test("prints a column table", () => {
  const { dir, file } = withCsv(`name,score
Ada,10
Bob,
`);
  const { lines, io } = capture();
  const code = main([file], io);
  rmSync(dir, { recursive: true, force: true });
  assert.equal(code, 0);
  assert.match(lines.join("\n"), /name\s+2\s+0/);
});

test("emits json lines", () => {
  const { dir, file } = withCsv(`name,score
Ada,10
Bob,
`);
  const { lines, io } = capture();
  const code = main([file, "--json"], io);
  rmSync(dir, { recursive: true, force: true });
  assert.equal(code, 0);
  const payload = lines.map((line) => JSON.parse(line));
  assert.equal(payload.length, 2);
  assert.equal(payload[0].name, "name");
  assert.equal(payload[1].nulls, 1);
});

test("reports missing files", () => {
  const { lines, io } = capture();
  const code = main(["/no/such/file.csv"], io);
  assert.equal(code, 1);
  assert.match(lines.join("\n"), /ENOENT/);
});

test("rejects multi-character delimiters", () => {
  const { dir, file } = withCsv(`a,b
1,2
`);
  const { lines, io } = capture();
  const code = main([file, "--delimiter", "::"], io);
  rmSync(dir, { recursive: true, force: true });
  assert.equal(code, 2);
  assert.match(lines.join("\n"), /delimiter must be one character/);
});
