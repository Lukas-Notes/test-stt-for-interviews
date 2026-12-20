#!/usr/bin/env bun
// Transcribe one audio file with one provider, write normalized JSON to ./out/<provider>.json
// Usage: bun transcribe.ts <provider> <audio-file>
// Providers:
//   deepgram-nova3 | deepgram-flux
//   assemblyai-37 | assemblyai:<model id> | assemblyai | assemblyai-35pro | assemblyai-3pro   (3-5-pro and 3-pro deprecated 2026-11-17)
//   whisper-diarization | whisperx | parakeet          (Replicate)
//   chirp3 | voxtral | mai                             (OpenRouter STT — text only, no timestamps)
//   or:<model id> | ord:<model id> (with diarize)    (any OpenRouter STT model, verbose_json)
//   or-nova3 | or-aai-36pro                            (OpenRouter STT, verbose_json — timestamps; nova-3 also diarizes)
//   gemini | gemini-helium                              (OpenRouter chat completions — timestamps via LLM)
//   gpt-4o                                             (Replicate — text only)

import { convertToMp3 } from "./convert-mp3.ts";

const [provider, audioPath] = process.argv.slice(2);
if (!provider || !audioPath) {
  console.error("usage: bun transcribe.ts <provider> <audio-file>");
  process.exit(1);
}
const audio = Bun.file(audioPath);
if (!(await audio.exists())) { console.error("no such file:", audioPath); process.exit(1); }

const OUT = process.env.OUT_DIR ?? `${import.meta.dir}/out`; // OUT_DIR keeps runs on another audio track apart
const need = (k: string) => { const v = Bun.env[k]; if (!v) { console.error(`missing ${k} in .env`); process.exit(1); } return v; };
const opt = (k: string) => Bun.env[k] ?? null;

type Seg = { start: number; end: number; speaker?: string | number | null; text: string };
type Word = { start: number; end: number; speaker?: string | number | null; word: string };

// Cache the MP3 conversion so multiple OR providers in one run don't re-encode
let _mp3Cache: Uint8Array | null = null;
async function getMp3(): Promise<Uint8Array> {
  if (_mp3Cache) return _mp3Cache;
  process.stderr.write("[convert] WAV → MP3 192kbps…");
  _mp3Cache = await convertToMp3(audioPath);
  process.stderr.write(` ${(_mp3Cache.length / 1024 / 1024).toFixed(1)}MB\n`);
  return _mp3Cache;
}
function toB64(buf: Uint8Array): string {
  return Buffer.from(buf).toString("base64");
}

const t0 = performance.now();
let result: any;

if      (provider === "deepgram-nova3")    result = await deepgramModel("nova-3");
else if (provider === "deepgram-flux")     result = await deepgramModel("flux-general-en");
else if (provider.startsWith("assemblyai:")) result = await assemblyaiModel(provider.slice(11)); // any model id, e.g. assemblyai:universal-3-6-pro
else if (provider === "assemblyai-37")     result = await assemblyaiModel("assemblyai-stt-3-7");
else if (provider === "assemblyai")        result = await assemblyaiModel("best");
else if (provider === "assemblyai-35pro")  result = await assemblyaiModel("universal-3-5-pro");
else if (provider === "assemblyai-3pro")   result = await assemblyaiModel("universal-3-pro");
else if (provider === "whisper-diarization") result = await replicateRun("thomasmol/whisper-diarization");
else if (provider === "whisperx")          result = await replicateRun("victor-upmeet/whisperx", whisperxExtra());
else if (provider === "gpt-4o")            result = await replicateRun("openai/gpt-4o-transcribe");
else if (provider === "parakeet")          result = await replicateRun("nvidia/parakeet-rnnt-1.1b");
else if (provider.startsWith("or:"))      result = await orStt(provider.slice(3), { response_format: "verbose_json", timestamp_granularities: ["word", "segment"], multipart: true }); // any OpenRouter STT model id
else if (provider.startsWith("ors:"))     result = await orStt(provider.slice(4), { response_format: "verbose_json", timestamp_granularities: ["segment"], multipart: true }); // segment timestamps only (Voxtral)
else if (provider.startsWith("ord:"))     result = await orStt(provider.slice(4), { response_format: "verbose_json", diarize: true, multipart: true }); // same, with diarization
else if (provider === "or-nova3")          result = await orStt("deepgram/nova-3", { response_format: "verbose_json", diarize: true, multipart: true });
else if (provider === "or-aai-36pro")      result = await orStt("assemblyai/universal-3-6-pro", { response_format: "verbose_json", timestamp_granularities: ["word", "segment"] });
else if (provider === "chirp3")            result = await orStt("google/chirp-3");
else if (provider === "voxtral")           result = await orStt("mistralai/voxtral-mini-transcribe");
else if (provider === "mai")               result = await orStt("microsoft/mai-transcribe-1.5");
else if (provider === "gemini")            result = await geminiTranscribe("google/gemini-3.5-flash");
else if (provider === "gemini-helium")     result = await geminiTranscribe("google/gemini-helium");
else { console.error("unknown provider:", provider); process.exit(1); }

result.wall_seconds = +((performance.now() - t0) / 1000).toFixed(1);

await Bun.write(`${OUT}/${provider}.json`,     JSON.stringify(result, null, 2));
await Bun.write(`${OUT}/${provider}.raw.json`, JSON.stringify(result._raw, null, 2));
delete result._raw;
console.log(`✓ ${provider}: ${result.segments.length} segs, ${result.num_speakers ?? "?"} speakers, ${result.audio_duration ?? "?"}s audio, ${result.wall_seconds}s wall → out/${provider}.json`);

function whisperxExtra() {
  const hf = opt("HUGGING_FACE_TOKEN");
  return hf ? { huggingface_access_token: hf, diarization: true } : {};
}

// ─── Deepgram ────────────────────────────────────────────────────────────────

async function deepgramModel(model: string) {
  const key = need("DEEPGRAM_API_KEY");
  // Flux models require /v2/listen; nova-* use /v1/listen
  const v = model.startsWith("flux") ? "v2" : "v1";
  const url = `https://api.deepgram.com/${v}/listen?model=${model}&smart_format=true&punctuate=true&diarize=true&utterances=true&language=en`;
  const r = await fetch(url, { method: "POST", headers: { Authorization: `Token ${key}`, "Content-Type": "audio/wav" }, body: audio });
  if (!r.ok) throw new Error(`deepgram ${r.status}: ${await r.text()}`);
  const j: any = await r.json();
  const alt = j.results?.channels?.[0]?.alternatives?.[0] ?? {};
  const words: Word[] = (alt.words ?? []).map((w: any) => ({ start: w.start, end: w.end, speaker: w.speaker, word: w.punctuated_word ?? w.word }));
  const segments: Seg[] = (j.results?.utterances ?? []).map((u: any) => ({ start: u.start, end: u.end, speaker: u.speaker, text: u.transcript }));
  return { provider, model, audio: audioPath, audio_duration: j.metadata?.duration,
    num_speakers: new Set(words.map((w) => w.speaker)).size || null,
    text: alt.transcript ?? "", segments, words, _raw: j };
}

// ─── AssemblyAI ───────────────────────────────────────────────────────────────

async function assemblyaiModel(speechModel: string) {
  const key = need("ASSEMBLYAI_API_KEY");
  const up = await fetch("https://api.assemblyai.com/v2/upload", { method: "POST", headers: { authorization: key }, body: audio });
  if (!up.ok) throw new Error(`assemblyai upload ${up.status}: ${await up.text()}`);
  const { upload_url } = await up.json();
  // speech_model (singular) is deprecated; use speech_models (plural, array)
  const body: any = { audio_url: upload_url, speaker_labels: true, punctuate: true, format_text: true, language_code: "en" };
  if (speechModel !== "best") body.speech_models = [speechModel];
  const sub = await fetch("https://api.assemblyai.com/v2/transcript", {
    method: "POST", headers: { authorization: key, "content-type": "application/json" },
    body: JSON.stringify(body) });
  if (!sub.ok) throw new Error(`assemblyai submit ${sub.status}: ${await sub.text()}`);
  const { id } = await sub.json();
  let j: any;
  for (;;) {
    await Bun.sleep(3000);
    const p = await fetch(`https://api.assemblyai.com/v2/transcript/${id}`, { headers: { authorization: key } });
    j = await p.json();
    if (j.status === "completed") break;
    if (j.status === "error") throw new Error(`assemblyai (${speechModel}): ${j.error}`);
    process.stdout.write(".");
  }
  process.stdout.write("\n");
  const ms = (n: number) => +(n / 1000).toFixed(3);
  const words: Word[] = (j.words ?? []).map((w: any) => ({ start: ms(w.start), end: ms(w.end), speaker: w.speaker, word: w.text }));
  const segments: Seg[] = (j.utterances ?? []).map((u: any) => ({ start: ms(u.start), end: ms(u.end), speaker: u.speaker, text: u.text }));
  return { provider, model: speechModel, audio: audioPath, audio_duration: j.audio_duration,
    num_speakers: new Set(words.map((w) => w.speaker)).size || null,
    text: j.text ?? "", segments, words, _raw: j };
}

// ─── OpenRouter STT (text-only — no timestamps) ───────────────────────────────

async function orStt(model: string, extra: Record<string, any> = {}) {
  const key = need("OPENROUTER_API_KEY");
  const mp3 = await getMp3();
  // Some providers (Deepgram) reject base64 JSON for long audio; multipart allows up to 25 MB.
  const multipart = !!extra.multipart; delete extra.multipart;
  // ZDR=1: only route to zero-data-retention endpoints (the request fails if the model has none).
  if (process.env.ZDR) extra.provider = { zdr: true };
  const form = new FormData();
  if (multipart) {
    form.append("model", model); form.append("language", "en"); form.append("file", new Blob([mp3], { type: "audio/mpeg" }), "audio.mp3");
    for (const [k, v] of Object.entries(extra)) for (const x of [v].flat()) form.append(Array.isArray(v) ? `${k}[]` : k, typeof x === "object" ? JSON.stringify(x) : String(x));
  }
  const r = await fetch("https://openrouter.ai/api/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, ...(multipart ? {} : { "Content-Type": "application/json" }) },
    body: multipart ? form : JSON.stringify({ model, language: "en", input_audio: { data: toB64(mp3), format: "mp3" }, ...extra }),
  });
  if (!r.ok) throw new Error(`openrouter stt ${r.status}: ${await r.text()}`);
  const j: any = await r.json();
  const text = (j.text ?? "").trim();
  const dur = j.duration ?? j.usage?.seconds ?? null;
  // verbose_json (Dec 2026): real segments/words when the model supports them; else one segment spanning the audio
  const segments: Seg[] = j.segments?.length ? j.segments.map((s: any) => ({ start: s.start, end: s.end, speaker: s.speaker ?? null, text: s.text.trim() }))
    : [{ start: 0, end: dur ?? 0, speaker: null, text }];
  const words: Word[] | null = j.words?.length ? j.words.map((w: any) => ({ start: w.start, end: w.end, speaker: w.speaker ?? null, word: w.word })) : null;
  // Scribe returns one segment for the whole file: rebuild turns from the words (new speaker, or a sentence end).
  if (words && segments.length <= 1) {
    segments.length = 0;
    for (const w of words) {
      const last = segments.at(-1);
      if (last && last.speaker === w.speaker && !/[.?!]$/.test(last.text)) { last.text += " " + w.word; last.end = w.end; }
      else segments.push({ start: w.start, end: w.end, speaker: w.speaker, text: w.word });
    }
  }
  const speakers = new Set((words ?? segments).map((x) => x.speaker).filter((x) => x != null));
  return { provider, model, audio: audioPath, audio_duration: dur, num_speakers: speakers.size || null, text, segments, words, _raw: j };
}

// ─── Gemini via OpenRouter chat completions (LLM-generated timestamps) ────────

async function geminiTranscribe(model: string) {
  const key = need("OPENROUTER_API_KEY");
  const mp3 = await getMp3();
  const prompt = `This is a street interview recording. The interviewer is Speaker A; label each interviewee B, C, ... in order of first appearance.

Transcribe this audio with precise timestamps. Output ONLY valid JSON — no markdown, no code fences, no explanation. Use this exact schema:
{
  "duration_seconds": <total audio duration as float>,
  "segments": [
    {"start": <float seconds>, "end": <float seconds>, "speaker": "A" | "B" | "C", "text": "<exact words spoken>"},
    ...
  ]
}

Be precise with start/end times. Every time the speaker changes, start a new segment. Do not merge different speakers into one segment.`;

  const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages: [{
        role: "user",
        content: [
          { type: "input_audio", input_audio: { data: toB64(mp3), format: "mp3" } },
          { type: "text", text: prompt },
        ],
      }],
      temperature: 0,
    }),
  });
  if (!r.ok) throw new Error(`gemini ${r.status}: ${await r.text()}`);
  const j: any = await r.json();
  const rawText: string = j.choices?.[0]?.message?.content ?? "";

  // Save raw LLM text for inspection
  await Bun.write(`${OUT}/${provider}.raw-text.txt`, rawText);
  // Parse JSON — strip markdown fences, extract largest JSON object
  const jsonStr = rawText.replace(/^```[a-z]*\n?/m, "").replace(/\n?```$/m, "").trim();
  let parsed: any = { segments: [] };
  const attempts = [jsonStr, ...(jsonStr.match(/\{[\s\S]+\}/g) ?? [])];
  for (const s of attempts) {
    try { parsed = JSON.parse(s); break; } catch { /* try next */ }
  }
  if (!parsed.segments?.length) console.error(`[gemini] JSON parse failed, raw saved to out/${provider}.raw-text.txt`);

  const segments: Seg[] = (parsed.segments ?? []).map((s: any) => ({
    start: s.start ?? 0, end: s.end ?? 0, speaker: s.speaker ?? null, text: s.text ?? "" }));
  const text = segments.map((s) => s.text).join(" ");
  const speakerSet = new Set(segments.map((s) => s.speaker).filter((x) => x != null));
  return { provider, model, audio: audioPath, audio_duration: parsed.duration_seconds ?? null,
    num_speakers: speakerSet.size || null, text, segments, words: null, _raw: { llmRaw: rawText, parsed } };
}

// ─── Replicate generic runner ─────────────────────────────────────────────────

async function replicateRun(slug: string, extraInput: Record<string, any> = {}) {
  const key = need("REPLICATE_API_TOKEN");
  const H = { Authorization: `Bearer ${key}` };

  // Upload file
  const fd = new FormData();
  fd.append("content", audio, audioPath.split("/").pop());
  const uf = await fetch("https://api.replicate.com/v1/files", { method: "POST", headers: H, body: fd });
  if (!uf.ok) throw new Error(`replicate upload ${uf.status}: ${await uf.text()}`);
  const fileUrl = (await uf.json()).urls.get;

  // Detect audio input field from live schema
  const m = await (await fetch(`https://api.replicate.com/v1/models/${slug}`, { headers: H })).json();
  const props = m.latest_version?.openapi_schema?.components?.schemas?.Input?.properties ?? {};
  const allFields = Object.keys(props);
  const audioField = allFields.find((k) => /^(file|audio|audio_file|input_audio|media)$/i.test(k))
    ?? allFields.find((k) => /file|audio/i.test(k) && props[k]?.format === "uri")
    ?? allFields.find((k) => /file|audio/i.test(k))
    ?? "audio";
  console.error(`[${slug}] fields: ${allFields.join(", ")} → using "${audioField}"`);

  const input = { [audioField]: fileUrl, ...extraInput };

  // Use versioned endpoint for community models
  const versionId = m.latest_version?.id;
  const predictUrl = versionId ? "https://api.replicate.com/v1/predictions" : `https://api.replicate.com/v1/models/${slug}/predictions`;
  const body = versionId ? { version: versionId, input } : { input };
  const create = await fetch(predictUrl, {
    method: "POST", headers: { ...H, "Content-Type": "application/json", Prefer: "wait=60" },
    body: JSON.stringify(body) });
  if (!create.ok) throw new Error(`replicate predict ${create.status}: ${await create.text()}`);
  let pred: any = await create.json();
  while (pred.status !== "succeeded" && pred.status !== "failed" && pred.status !== "canceled") {
    await Bun.sleep(3000); process.stdout.write(".");
    pred = await (await fetch(pred.urls.get, { headers: H })).json();
  }
  process.stdout.write("\n");
  if (pred.status !== "succeeded") throw new Error(`replicate ${pred.status}: ${JSON.stringify(pred.error)}`);
  return normalizeReplicate(pred.output, slug, pred);
}

function normalizeReplicate(out: any, model: string, pred: any) {
  // gpt-4o-transcribe streams tokens → array of strings
  if (Array.isArray(out) && out.every((x) => typeof x === "string")) {
    const text = out.join("").trim();
    return { provider, model, audio: audioPath, audio_duration: null, num_speakers: null,
      text, segments: [{ start: 0, end: 0, speaker: null, text }], words: null, _raw: out };
  }
  let segs: any[] = [];
  if (Array.isArray(out?.segments)) segs = out.segments;
  else if (Array.isArray(out?.chunks))  segs = out.chunks;
  else if (Array.isArray(out))          segs = out;

  const segments: Seg[] = segs.map((s: any) => ({
    start: s.start ?? s.timestamp?.[0] ?? s.from ?? 0, end: s.end ?? s.timestamp?.[1] ?? s.to ?? 0,
    speaker: s.speaker ?? null, text: (s.text ?? s.transcription ?? "").trim() }));

  const flatW = [
    ...segs.flatMap((s: any) => s.words ?? []),
    ...(Array.isArray(out?.words) ? out.words : []),
  ].filter((w) => w.start != null || w.timestamp != null);
  const words: Word[] | null = flatW.length
    ? flatW.map((w: any) => ({ start: w.start ?? w.timestamp?.[0] ?? 0, end: w.end ?? w.timestamp?.[1] ?? 0, speaker: w.speaker ?? null, word: w.word ?? w.text ?? "" }))
    : null;

  const text = typeof out === "string" ? out : (out?.text ?? out?.transcription ?? segments.map((s) => s.text).join(" "));
  const speakerSet = new Set(segments.map((s) => s.speaker).filter((x) => x != null));
  return { provider, model, audio: audioPath,
    audio_duration: out?.duration ?? pred.metrics?.audio_duration ?? null,
    num_speakers: out?.num_speakers ?? (speakerSet.size || null),
    text, segments, words, _raw: out };
}
