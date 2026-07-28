import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { parseCsv } from "./csv.ts";
import { formatTable, summarize } from "./stats.ts";

export type CliIo = {
  out: (line: string) => void;
  err: (line: string) => void;
};

const HELP = `Usage: csvstats <file.csv> [options]

Options:
  --delimiter <char>  Field separator (default: ,)
  --json              Print one JSON object per column
  --help              Show this help

Exit codes:
  0  success
  1  file or parse error
  2  usage error`;

export function main(argv: string[], io: CliIo): number {
  let file = "";
  let delimiter = ",";
  let json = false;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") {
      io.out(HELP);
      return 0;
    }
    if (arg === "--json") {
      json = true;
      continue;
    }
    if (arg === "--delimiter") {
      const value = argv[index + 1];
      if (!value) {
        io.err("missing delimiter value");
        return 2;
      }
      delimiter = value;
      index += 1;
      continue;
    }
    if (arg.startsWith("--delimiter=")) {
      delimiter = arg.slice("--delimiter=".length);
      continue;
    }
    if (arg.startsWith("-")) {
      io.err(`unknown option: ${arg}`);
      return 2;
    }
    if (file !== "") {
      io.err(`unexpected argument: ${arg}`);
      return 2;
    }
    file = arg;
  }

  if (file === "") {
    io.err("usage: csvstats <file.csv> [--delimiter <char>] [--json]");
    return 2;
  }
  if (delimiter.length !== 1) {
    io.err("delimiter must be one character");
    return 2;
  }

  try {
    const text = readFileSync(file, "utf8");
    const table = parseCsv(text, delimiter);
    if (table.header.length === 0) {
      io.err("empty csv");
      return 1;
    }
    const summaries = summarize(table);
    if (json) {
      for (const summary of summaries) {
        io.out(JSON.stringify(summary));
      }
    } else {
      io.out(formatTable(summaries));
    }
    return 0;
  } catch (error) {
    io.err(error instanceof Error ? error.message : "failed to read csv");
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2), {
    out: (line) => console.log(line),
    err: (line) => console.error(line),
  });
}
