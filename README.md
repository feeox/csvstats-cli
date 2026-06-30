# csvstats-cli

Print column count, null count, and min/max for a CSV export. Reads rows once; no dependencies beyond Node 22.

## Quick start

```
node --experimental-strip-types src/cli.ts exports.csv
```

Requires Node 22.6+.

## Flags

| Flag | Default | Meaning |
| --- | --- | --- |
| `--delimiter <char>` | `,` | Field separator. Must be one character. |
| `--json` | off | Emit one JSON object per column (JSONL). |
| `--help` | off | Print usage and exit 0. |

Exit codes: `0` success, `1` read or parse error, `2` bad usage.

## Example

`exports.csv`:

```
name,score,team
Ada,10,red
Bob,,blue
Cid,7,red
```

Run:

```
node --experimental-strip-types src/cli.ts exports.csv
```

Output:

```
column  count  nulls  min  max  kind
name    3      0      Ada  Cid  text
score   2      1      7    10   number
team    3      0      blue red  text
```

JSONL mode:

```
node --experimental-strip-types src/cli.ts exports.csv --json
{"name":"name","count":3,"nulls":0,"min":"Ada","max":"Cid","kind":"text"}
{"name":"score","count":2,"nulls":1,"min":"7","max":"10","kind":"number"}
```

## Tests

```
npm test
```

The parser handles quoted fields and escaped quotes. It does not handle embedded newlines inside quoted fields. Nulls are empty strings, `null`, `na`, or `n/a` (case-insensitive).

Rows are read into memory; split very large exports before running.