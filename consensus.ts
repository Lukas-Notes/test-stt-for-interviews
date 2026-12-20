#!/usr/bin/env bun
// No hand-made reference? Let the models vote. For each model:
//   solo   = words no other model heard (possible inventions)
//   missed = words another model heard, confirmed by a third, that this one lacks
// Usage: OUT_DIR=out/mic0001 bun consensus.ts <provider> <provider> <provider> [...]   (3 or more)
import { norm } from "./agreement.ts";

const FILL = new Set(["uh", "um", "ah", "er", "hmm", "mm", "oh", "eh"]);

// Indices of `a` that line up with an equal word in `b` (Levenshtein alignment).
export function matched(a: string[], b: string[]) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => new Uint16Array(b.length + 1).fill(i, 0, 1));
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  const hit = new Set<number>();
  for (let i = a.length, j = b.length; i && j; ) {
    if (d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { if (a[i - 1] === b[j - 1]) hit.add(i - 1); i--; j--; }
    else if (d[i][j] === d[i][j - 1] + 1) j--;
    else i--;
  }
  return hit;
}

if (import.meta.main) {
  const m = matched(["a", "b", "c"], ["a", "x", "c", "d"]);
  if (!(m.has(0) && !m.has(1) && m.has(2) && m.size === 2)) throw new Error("matched self-check failed");
  const ids = process.argv.slice(2);
  if (ids.length < 3) { console.error("usage: bun consensus.ts <provider> <provider> <provider> [...]"); process.exit(1); }
  const OUT = process.env.OUT_DIR ?? `${import.meta.dir}/out`;
  const W = await Promise.all(ids.map(async (p) => norm((await Bun.file(`${OUT}/${p}.json`).json()).text).filter((w) => !FILL.has(w))));
  // M[x][y] = indices of x's words that y also has
  const M = W.map((a, x) => W.map((b, y) => (x === y ? new Set<number>() : matched(a, b))));
  console.log("model\twords\tsolo\tmissed");
  ids.forEach((id, x) => {
    const solo = W[x].filter((_, i) => !M[x].some((s) => s.has(i))).length;
    // For each other model y: its words a third model confirms but x lacks. Report the largest such count.
    const missed = Math.max(...ids.map((_, y) => (y === x ? 0 : W[y].filter((_, i) => !M[y][x].has(i) && M[y].some((s, z) => z !== x && s.has(i))).length)));
    console.log(`${id}\t${W[x].length}\t${solo}\t${missed}`);
  });
}
