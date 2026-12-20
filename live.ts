#!/usr/bin/env bun
// Stream a recorded file to a realtime speech model on OpenRouter and save the text.
// Used to try ElevenLabs Scribe v3 Live, which has no batch endpoint there yet.
//   OPENROUTER_API_KEY=... bun live.ts <audio> [model] [out.txt]
// Sends at real-time pace (a 60 s clip takes 60 s). Billed per session hour.
// Scribe's realtime frames are not in OpenRouter's docs; these are ElevenLabs' own.
const [audio, model = "elevenlabs/scribe-v3-live", outPath = "live.txt"] = process.argv.slice(2);
if (!audio || !process.env.OPENROUTER_API_KEY) { console.error("usage: OPENROUTER_API_KEY=... bun live.ts <audio> [model] [out.txt]"); process.exit(1); }

const RATE = 16000;
const ff = Bun.spawnSync(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", audio, "-ac", "1", "-ar", String(RATE), "-f", "s16le", "-"]);
if (ff.exitCode !== 0) throw new Error(`ffmpeg failed: ${ff.stderr}`);
const pcm = new Uint8Array(ff.stdout);

const url = `wss://openrouter.ai/api/alpha/realtime?model=${model}&language_code=en&audio_format=pcm_${RATE}&commit_strategy=vad&include_timestamps=true`;
// Bun accepts headers on a client WebSocket; browsers do not.
const ws = new WebSocket(url, { headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` } } as any);
const committed: { text: string; words?: { type: string; speaker_id: string | null }[] }[] = [];
ws.onmessage = (e) => {
  const m = JSON.parse(String(e.data));
  if (m.message_type === "committed_transcript_with_timestamps") committed.push(m);
  else if (/error/.test(m.message_type ?? "")) console.error("error frame:", JSON.stringify(m).slice(0, 300));
};
ws.onclose = (e) => { if (e.code !== 1000) console.error("closed", e.code, e.reason); };
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = () => reject(new Error("could not connect")); });

const CHUNK = RATE; // 0.5 s of 16-bit mono
for (let i = 0; i < pcm.length; i += CHUNK) {
  ws.send(JSON.stringify({ message_type: "input_audio_chunk", audio_base_64: Buffer.from(pcm.subarray(i, i + CHUNK)).toString("base64"), commit: i + CHUNK >= pcm.length, sample_rate: RATE }));
  await Bun.sleep(500);
}
await Bun.sleep(6000); // let the last commit arrive
ws.close();

const text = committed.map((m) => m.text).join(" ").replace(/\s+/g, " ").trim();
await Bun.write(outPath, `${text}\n`);
const words = committed.flatMap((m) => m.words ?? []).filter((w) => w.type === "word");
console.log(`${outPath}: ${text.split(" ").filter(Boolean).length} words, ${words.length} with timestamps, speaker labels: ${words.some((w) => w.speaker_id != null) ? "yes" : "none"}`);
