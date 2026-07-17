import type { CsvTable } from "./csv.ts";

export type ColumnKind = "number" | "text" | "empty";

export type ColumnSummary = {
  name: string;
  count: number;
  nulls: number;
  min: string | null;
  max: string | null;
  kind: ColumnKind;
};

function isNullValue(value: string): boolean {
  const normalized = value.toLowerCase();
  return normalized === "" || normalized === "null" || normalized === "na" || normalized === "n/a";
}

function isNumeric(value: string): boolean {
  return value !== "" && Number.isFinite(Number(value));
}

function compareValues(left: string, right: string, kind: ColumnKind): number {
  if (kind === "number") {
    return Number(left) - Number(right);
  }
  return left.localeCompare(right);
}

export function summarize(table: CsvTable): ColumnSummary[] {
  return table.header.map((name, index) => {
    const values = table.rows.map((row) => (row[index] ?? "").trim());
    const nonNull = values.filter((value) => !isNullValue(value));
    const kind: ColumnKind =
      nonNull.length === 0 ? "empty" : nonNull.every(isNumeric) ? "number" : "text";
    let min: string | null = null;
    let max: string | null = null;

    for (const value of nonNull) {
      if (min === null || compareValues(value, min, kind) < 0) {
        min = value;
      }
      if (max === null || compareValues(value, max, kind) > 0) {
        max = value;
      }
    }

    return {
      name,
      count: nonNull.length,
      nulls: values.length - nonNull.length,
      min,
      max,
      kind,
    };
  });
}

export function formatTable(summaries: ColumnSummary[]): string {
  const header = ["column", "count", "nulls", "min", "max", "kind"];
  const rows = summaries.map((summary) => [
    summary.name,
    String(summary.count),
    String(summary.nulls),
    summary.min ?? "-",
    summary.max ?? "-",
    summary.kind,
  ]);
  const widths = header.map((label, index) =>
    Math.max(label.length, ...rows.map((row) => row[index].length)),
  );
  const render = (row: string[]): string =>
    row.map((cell, index) => cell.padEnd(widths[index])).join("  ").trimEnd();

  return [render(header), ...rows.map(render)].join("\n");
}
