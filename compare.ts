#!/usr/bin/env bun
// Compare all normalized transcripts in ./out plus the existing whisperx baseline.
// Usage: bun compare.ts [path-to-existing-whisperx-transcription.json]
// Writes COMPARISON.md.

import { readdirSync } from "fs";

const DIR = import.meta.dir;
const OUT = `${DIR}/out`;
const SAMPLE_UNTIL = 90; // seconds of readable transcript to show per provider

type T = { provider: string; model: string; audio_duration: number | null; wall_seconds?: number;
  num_speakers: number | null; text: string; segments: any[]; words: any[] | null };

const loaded: T[] = [];

// existing whisperx baseline (word ts, no diarization)
const wxPath = process.argv[2];
if (wxPath && (await Bun.file(wxPath).exists())) {
  const wx: any = await Bun.file(wxPath).json();
  const words = wx.segments.flatMap((s: any) => (s.words ?? []).map((w: any) => ({ start: w.start, end: w.end, word: w.word, speaker: null })));
  loaded.push({ provider: "whisperx (existing)", model: "whisperx", audio_duration: wx.segments.at(-1)?.end ?? null,
    num_speakers: null, text: wx.segments.map((s: any) => s.text).join(" ").trim(),
    segments: wx.segments.map((s: any) => ({ start: s.start, end: s.end, speaker: null, text: s.text.trim() })), words });
}

for (const f of readdirSync(OUT).filter((f) => f.endsWith(".json") && !f.endsWith(".raw.json"))) {
  loaded.push(await Bun.file(`${OUT}/${f}`).json());
}
if (!loaded.length) { console.error("nothing in ./out — run transcribe.ts first"); process.exit(1); }

const wc = (s: string) => (s.trim().match(/\S+/g) ?? []).length;
const lastEnd = (t: T) => Math.max(0, ...t.segments.map((s) => s.end ?? 0), ...(t.words ?? []).map((w) => w.end ?? 0));

let md = `# Transcription comparison — \`${loaded[0]?.segments && process.argv[2]?.split("/").pop()}\`\n\n`;
md += `Audio: longest interview (_0003_D, two British girls, ~7:26).\n\n`;
md += `## Scorecard\n\n`;
md += `| Provider | Model | Words | Speakers | Word ts | Seg ts | Cutting? | Segs | Wall |\n`;
md += `|---|---|--:|--:|:--:|:--:|:--:|--:|--:|\n`;
for (const t of loaded) {
  const cov = t.audio_duration ? `${Math.round((lastEnd(t) / t.audio_duration) * 100)}%` : "?";
  const hasSegTs = t.segments.length > 1 && t.segments.some((s: any) => (s.start ?? 0) > 0);
  const hasWordTs = !!(t.words?.length);
  const cuttable = hasSegTs || hasWordTs ? "✅" : "❌ text only";
  md += `| ${t.provider} | ${t.model} | ${wc(t.text)} | ${t.num_speakers ?? "—"} | ${hasWordTs ? "✅" : "❌"} | ${hasSegTs ? "✅" : "❌"} | ${cuttable} | ${t.segments.length} | ${t.wall_seconds ? t.wall_seconds + "s" : "—"} |\n`;
}

md += `\n## Readable sample (first ${SAMPLE_UNTIL}s, speaker-tagged)\n\n`;
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
for (const t of loaded) {
  md += `### ${t.provider}\n\n`;
  const segs = t.segments.filter((s) => (s.start ?? 0) < SAMPLE_UNTIL);
  for (const s of segs) {
    const spk = s.speaker != null ? `**[S${s.speaker}]** ` : "";
    md += `- \`${fmt(s.start ?? 0)}\` ${spk}${s.text}\n`;
  }
  md += `\n`;
}

await Bun.write(`${DIR}/COMPARISON.md`, md);
console.log(md);
console.log(`\n→ ${DIR}/COMPARISON.md`);
