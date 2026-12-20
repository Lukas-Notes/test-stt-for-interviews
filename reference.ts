#!/usr/bin/env bun
// Hand-made reference for one minute of the clip, then score every model against it.
//   bun reference.ts [audio.wav] [startSec]   serve the listening page (picks the hardest minute if no start)
//   bun reference.ts score                     score models against the saved out/reference.json
import { norm, wer } from "./agreement.ts";

const OUT = process.env.OUT_DIR ?? `${import.meta.dir}/out`;
const LEN = 60;
const MODELS: Record<string, string> = {
  "AssemblyAI 3-7": "assemblyai-37",
  "Scribe v2": "ord:elevenlabs/scribe-v2",
  "MAI 2.5": "ord:microsoft/mai-transcribe-2.5",
  "Voxtral Small 3": "ors:mistralai/voxtral-small-transcribe-3-0",
  "Gemini Helium": "gemini-helium",
  "Deepgram Nova-3": "or-nova3",
  "3-6-pro": "or-aai-36pro",
  "AssemblyAI 3-5-pro": "assemblyai-35pro",
  "Voxtral Mini 3": "ors:mistralai/voxtral-mini-transcribe-3-0",
  "Grok STT 2.0": "or:x-ai/grok-stt-2.0",
};
// On screen: the current pick, its best challenger, and the best LLM listener. Scoring still covers every model.
const SHOWN = ["AssemblyAI 3-7", "Scribe v2"];

type W = { start: number; end: number; speaker: unknown; word: string };
type S = { start: number; end: number; speaker: unknown; text: string };
const load = async (id: string) => Bun.file(`${OUT}/${id}.json`).json() as Promise<{ words: W[] | null; segments: S[] }>;

// Words in [a,b). Segment-only models: a segment counts when its midpoint is inside (approximate at the edges).
function slice(t: { words: W[] | null; segments: S[] }, a: number, b: number) {
  if (t.words?.length) {
    const ws = t.words.filter((w) => w.start >= a && w.start < b);
    const runs: { speaker: string; text: string; start: number }[] = [];
    for (const w of ws) {
      const sp = String(w.speaker ?? "?");
      if (runs.at(-1)?.speaker === sp) runs.at(-1)!.text += " " + w.word;
      else runs.push({ speaker: sp, text: w.word, start: w.start });
    }
    return { exact: true, runs };
  }
  const segs = t.segments.filter((s) => (s.start + s.end) / 2 >= a && (s.start + s.end) / 2 < b);
  return { exact: false, runs: segs.map((s) => ({ speaker: String(s.speaker ?? "?"), text: s.text, start: s.start })) };
}
const textOf = (r: { runs: { text: string }[] }) => r.runs.map((x) => x.text).join(" ");

if (process.argv[2] === "score") {
  const ref = await Bun.file(`${OUT}/reference.json`).json();
  const R = norm(ref.text);
  console.log(`reference ${ref.start}-${ref.end}s, ${R.length} words. WER, lower is better:`);
  const rows = [];
  for (const [name, id] of Object.entries(MODELS)) {
    if (!(await Bun.file(`${OUT}/${id}.json`).exists())) continue;
    const s = slice(await load(id), ref.start, ref.end);
    rows.push({ name, wer: wer(R, norm(textOf(s))), words: norm(textOf(s)).length, exact: s.exact });
  }
  for (const f of new Bun.Glob("reference-ai-*.txt").scanSync(OUT)) {
    const h = norm((await Bun.file(`${OUT}/${f}`).text()).replaceAll("[?]", ""));
    rows.push({ name: `${f.slice(13, -4)} (LLM listening)`, wer: wer(R, h), words: h.length, exact: true });
  }
  for (const r of rows.sort((a, b) => a.wer - b.wer))
    console.log(`${(r.wer * 100).toFixed(1).padStart(6)}%  ${String(r.words).padStart(4)} words  ${r.name}${r.exact ? "" : "  (segment timing, edges approximate)"}`);
  process.exit(0);
}

const audio = process.argv[2] ?? `${OUT}/mono_44k.wav`;
if (!(await Bun.file(audio).exists())) throw new Error(`audio not found: ${audio}`);
const ts = Object.fromEntries(await Promise.all(SHOWN.map(async (n) => [n, await load(MODELS[n])])));

// Hardest minute: where AssemblyAI 3-7 and Scribe v2 disagree most, with enough speech to matter.
let start = Number(process.argv[3]);
if (Number.isNaN(start)) {
  const dur = Math.max(...ts["AssemblyAI 3-7"].words!.map((w: W) => w.end));
  let best = -1;
  for (let a = 0; a + LEN <= dur; a += 5) {
    const x = norm(textOf(slice(ts["AssemblyAI 3-7"], a, a + LEN))), y = norm(textOf(slice(ts["Scribe v2"], a, a + LEN)));
    if (y.length < 80) continue;
    const score = wer(y, x) * y.length;
    if (score > best) [best, start] = [score, a];
  }
}
const end = start + LEN;
const cols: { name: string; exact: boolean; ai?: boolean; runs: { speaker: string; text: string; start: number }[] }[] = SHOWN.map((n) => ({ name: n, ...slice(ts[n], start, end) }));
// LLM listening transcripts from ai-reference.ts: no timestamps, one line per speaker turn.
for (const f of new Bun.Glob("reference-ai-*.txt").scanSync(OUT)) if (f.includes("carbon"))
  cols.push({ name: f.slice(13, -4), exact: false, ai: true, runs: (await Bun.file(`${OUT}/${f}`).text()).split("\n").filter(Boolean).map((text) => ({ speaker: "", text, start: NaN })) });
const saved = (await Bun.file(`${OUT}/reference.json`).exists()) ? await Bun.file(`${OUT}/reference.json`).json() : null;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const page = `<!doctype html><meta charset=utf-8><title>Reference ${start}-${end}s</title>
<style>
body{font:15px system-ui;margin:16px;background:#111;color:#ddd}
.bar{position:sticky;top:0;background:#111;padding:8px 0;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
button{background:#333;color:#eee;border:0;padding:6px 10px;border-radius:6px;cursor:pointer}
.grid{display:grid;grid-template-columns:repeat(${cols.length},minmax(200px,1fr));overflow-x:auto;gap:10px;margin-top:10px}
.col{background:#1b1b1b;border-radius:8px;padding:8px;font-size:13px;line-height:1.45}
.col h3{margin:0 0 6px;font-size:13px}.run{cursor:pointer;margin:0 0 6px}.run:hover{background:#2a2a2a}
.sp{color:#8bf;font-weight:600;margin-right:4px}.t{color:#777;font-size:11px}
textarea{width:100%;height:220px;font:15px system-ui;background:#1b1b1b;color:#fff;border:1px solid #444;border-radius:8px;padding:8px;box-sizing:border-box}
#msg{color:#8f8}
</style>
<div class=bar>
<audio id=a controls src="/audio" preload=auto></audio>
<button onclick="go(0)">Start</button><button onclick="a.currentTime-=5">-5s</button><button onclick="a.currentTime+=5">+5s</button>
<button onclick="a.playbackRate=a.playbackRate==1?.75:1;this.textContent=a.playbackRate+'x'">1x</button>
<span id=now class=t></span>
</div>
<p class=t>Minute ${start}-${end}s of the clip. Click a line to jump there. Type what you actually hear below; copy one model's text as a start if it helps. Words only, no speaker labels needed.</p>
<textarea id=ref placeholder="What is really said in this minute..."></textarea>
<button onclick="save()">Save reference</button> <span id=msg></span>
<div class=grid>${cols.map((c, i) => `<div class=col><h3>${esc(c.name)}${c.ai ? ' <span class=t>(LLM listening)</span>' : c.exact ? "" : ' <span class=t>(segments)</span>'} <button onclick="copyCol(${i})">copy</button></h3>${c.runs
  .map((r) => c.ai ? `<p class=run>${esc(r.text)}</p>` : `<p class=run onclick="go(${(r.start - start).toFixed(2)})"><span class=sp>${esc(r.speaker)}</span><span class=t>${(r.start - start).toFixed(0)}s</span> ${esc(r.text)}</p>`)
  .join("")}</div>`).join("")}</div>
<script>
const a=document.getElementById('a'),ref=document.getElementById('ref'),cols=${JSON.stringify(cols.map(textOf))};
ref.value=localStorage.ref_${start}||${JSON.stringify(saved?.start === start ? saved.text : "")};
ref.oninput=()=>localStorage.ref_${start}=ref.value;
function go(t){a.currentTime=Math.max(0,t);a.play()}
function copyCol(i){if(!ref.value.trim()||confirm('Replace your text?')){ref.value=cols[i];ref.oninput()}}
a.ontimeupdate=()=>now.textContent=a.currentTime.toFixed(1)+'s';
async function save(){const r=await fetch('/save',{method:'POST',body:ref.value});msg.textContent=r.ok?'Saved. Tell Claude "score".':'Save failed'}
</script>`;

// Clip the minute once so the browser gets a small file it can seek in.
const clip = `${OUT}/reference-clip-${start}.wav`;
if (!(await Bun.file(clip).exists())) {
  const p = Bun.spawnSync(["ffmpeg", "-loglevel", "error", "-y", "-ss", String(start), "-t", String(LEN), "-i", audio, clip]);
  if (p.exitCode !== 0) throw new Error(p.stderr.toString());
}

const server = Bun.serve({
  hostname: "127.0.0.1",
  port: Number(process.env.PORT ?? 4517),
  routes: {
    "/": () => new Response(page, { headers: { "content-type": "text/html" } }),
    // Browsers only seek in audio when the server answers Range requests.
    "/audio": (req) => {
      const f = Bun.file(clip), m = /bytes=(\d+)-(\d*)/.exec(req.headers.get("range") ?? "");
      if (!m) return new Response(f, { headers: { "accept-ranges": "bytes", "content-type": "audio/wav" } });
      const a = Number(m[1]), b = m[2] ? Math.min(Number(m[2]), f.size - 1) : f.size - 1;
      return new Response(f.slice(a, b + 1), { status: 206, headers: { "content-range": `bytes ${a}-${b}/${f.size}`, "accept-ranges": "bytes", "content-type": "audio/wav" } });
    },
    "/save": {
      POST: async (req) => {
        const text = (await req.text()).slice(0, 20000);
        await Bun.write(`${OUT}/reference.json`, JSON.stringify({ start, end, text, saved: new Date().toISOString() }, null, 2));
        return new Response("ok");
      },
    },
  },
});
console.log(`Reference page for ${start}-${end}s: ${server.url}`);
