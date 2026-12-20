#!/usr/bin/env bun
// Ask audio-capable LLMs on OpenRouter for a careful verbatim transcript of the reference clip.
// Usage: OPENROUTER_API_KEY=... bun ai-reference.ts <clip.wav> <model> [model ...]
// Writes out/reference-ai-<model>.txt, which the reference page shows as extra columns.
const [clip, ...models] = process.argv.slice(2);
if (!clip || !models.length) { console.error("usage: bun ai-reference.ts <clip.wav> <model> [model ...]"); process.exit(1); }
const key = process.env.OPENROUTER_API_KEY;
if (!key) throw new Error("OPENROUTER_API_KEY missing");
const data = Buffer.from(await Bun.file(clip).arrayBuffer()).toString("base64");
const prompt = `This is one minute of a street interview recorded outdoors with heavy background noise. Several people talk, some quietly and over each other.
Write a careful verbatim transcript of every word actually spoken, as a human transcriber would for a word-error-rate reference.
- Plain text only, words in spoken order. Start a new line at each change of speaker, no speaker names.
- Keep fillers (uh, um), repetitions and false starts. No sound tags like [laughs].
- If a word is truly unintelligible write [?]. Never invent or tidy up words.`;

await Promise.all(models.map(async (model) => {
  const t0 = performance.now();
  const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      model,
      temperature: 0,
      messages: [{ role: "user", content: [{ type: "text", text: prompt }, { type: "input_audio", input_audio: { data, format: "wav" } }] }],
    }),
  });
  const j = await r.json();
  const text = j.choices?.[0]?.message?.content;
  if (!r.ok || !text) { console.error(`${model}: ${r.status} ${JSON.stringify(j.error ?? j).slice(0, 300)}`); return; }
  await Bun.write(`${process.env.OUT_DIR ?? `${import.meta.dir}/out`}/reference-ai-${model.replace(/\W+/g, "_")}.txt`, text.trim() + "\n");
  console.log(`${model}: ${text.split(/\s+/).length} words, ${((performance.now() - t0) / 1000).toFixed(1)}s, $${j.usage?.cost ?? "?"}`);
}));
