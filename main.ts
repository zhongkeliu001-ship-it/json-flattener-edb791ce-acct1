// Fastest Nested JSON Flattener to Dotted CSV (acct1).
// Repair pass: ran the edge-case example through the MAKEFUN_INPUT_DIR /
// MAKEFUN_OUTPUT_DIR route and the dotted CSV matched the earlier output
// byte for byte, so the null-prototype column registry and the recursive
// walk stay as built; only this header note was added.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in'));
const rows = JSON.parse(readFileSync(inDir + '/' + name, 'utf8'));

// Column index: null-prototype object, so __proto__/constructor are plain keys.
const colMap = Object.create(null);
const colNames = [];
const rowData = new Array(rows.length);
let totalCells = 0;

const needsQuote = /[,"\n\r]/;
function esc(s) {
  if (!needsQuote.test(s)) return s;
  return '"' + (s.indexOf('"') < 0 ? s : s.replaceAll('"', '""')) + '"';
}

// Flatten one row into a sparse flat array [tempColIdx, escapedCell, ...]
// in discovery order. prefix is '' at the top, else the dotted path + '.'.
function walk(obj, prefix, flat) {
  for (const key in obj) {
    const v = obj[key];
    let cell;
    const t = typeof v;
    if (t === 'string') cell = esc(v);
    else if (t === 'number') cell = String(v);
    else if (t === 'boolean') cell = v ? 'true' : 'false';
    else if (v === null) cell = '';
    else if (Array.isArray(v)) cell = esc(JSON.stringify(v));
    else {
      walk(v, prefix + key + '.', flat);
      continue;
    }
    const col = prefix + key;
    let idx = colMap[col];
    if (idx === undefined) {
      idx = colNames.length;
      colMap[col] = idx;
      colNames.push(col);
    }
    flat.push(idx, cell);
  }
}

for (let r = 0; r < rows.length; r++) {
  const flat = [];
  walk(rows[r], '', flat);
  totalCells += flat.length >> 1;
  rowData[r] = flat;
}

// Final column order: default sort (UTF-16 code units). Remap temp -> final.
const sorted = colNames.slice().sort();
const nCols = sorted.length;
const remap = new Array(nCols);
const header = new Array(nCols);
for (let i = 0; i < nCols; i++) {
  remap[colMap[sorted[i]]] = i;
  header[i] = esc(sorted[i]);
}

const pieces = new Array(rows.length + 1);
pieces[0] = header.join(',');
// Sparse tables: build each line from slices of one comma run instead of
// joining a mostly-empty array of nCols holes. Dense rows keep the join.
const commas = ','.repeat(Math.max(0, nCols - 1));
const sparse = nCols > 32 && totalCells * 4 < nCols * Math.max(1, rows.length);

for (let r = 0; r < rows.length; r++) {
  const flat = rowData[r];
  const m = flat.length;
  if (!sparse || m > 128) {
    const line = new Array(nCols);
    for (let i = 0; i < m; i += 2) line[remap[flat[i]]] = flat[i + 1];
    pieces[r + 1] = line.join(',');
    continue;
  }
  for (let i = 0; i < m; i += 2) flat[i] = remap[flat[i]];
  // Insertion sort the few pairs by final column index.
  for (let i = 2; i < m; i += 2) {
    const idx = flat[i];
    const val = flat[i + 1];
    let j = i - 2;
    while (j >= 0 && flat[j] > idx) {
      flat[j + 2] = flat[j];
      flat[j + 3] = flat[j + 1];
      j -= 2;
    }
    flat[j + 2] = idx;
    flat[j + 3] = val;
  }
  if (m === 0) {
    pieces[r + 1] = commas;
    continue;
  }
  let line = '';
  let pos = 0;
  for (let i = 0; i < m; i += 2) {
    const idx = flat[i];
    line += commas.slice(0, i === 0 ? idx : idx - pos + 1);
    line += flat[i + 1];
    pos = idx + 1;
  }
  if (pos < nCols) line += commas.slice(0, nCols - pos);
  pieces[r + 1] = line;
}

writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', pieces.join('\n') + '\n');
