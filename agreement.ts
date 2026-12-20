#!/usr/bin/env bun
// Word-level disagreement (WER) between transcripts in ./out, against a chosen reference.
// No hand-made ground truth here, so this ranks agreement, not accuracy.
// Usage: bun agreement.ts <reference-provider> [provider ...]
export const norm = (s: string) => s.replace(/\[[^\]]*\]/g, " ").toLowerCase().replace(/[^a-z0-9' ]/g, " ").split(/\s+/).filter(Boolean);
const load = async (p: string) => norm((await Bun.file(`${import.meta.dir}/out/${p}.json`).json()).text);
export function wer(r: string[], h: string[]) {
  let prev = Array.from({ length: h.length + 1 }, (_, j) => j);
  for (let i = 1; i <= r.length; i++) {
    const cur = [i];
    for (let j = 1; j <= h.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (r[i - 1] === h[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[h.length] / r.length;
}
if (import.meta.main) {
  if (wer(["a", "b"], ["a", "c"]) !== 0.5) throw new Error("wer self-check failed");
  const [ref, ...rest] = process.argv.slice(2);
  if (!ref) { console.error("usage: bun agreement.ts <reference-provider> [provider ...]"); process.exit(1); }
  const R = await load(ref);
  for (const p of rest) console.log(`${p}\t${(wer(R, await load(p)) * 100).toFixed(1)}%`);
}
