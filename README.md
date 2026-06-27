# Transcription Model Shootout

Benchmark of 14 speech-to-text models for **AI-assisted video cutting** of short street interviews (English, mixed accents, DJI Osmo mic). Goal: accurate words + **word-level timestamps** + **speaker diarization**.

**Winner: AssemblyAI `universal-3-5-pro`** — best diarization, fastest in its quality tier, cheapest of the options that actually do diarization.

📄 [results.md](results.md) — full findings · [AGENTS.md](AGENTS.md) — API how-to & gotchas

## Scorecard

| Model | Speakers | Word ts | Quality | $/hr | Cutting-ready |
|---|:---:|:---:|---|--:|:---:|
| **AssemblyAI universal-3-5-pro** | **2 ✅** | **✅** | **Excellent** | **$0.21** | **✅ winner** |
| AssemblyAI universal-3-pro | 2 ✅ | ✅ | Excellent | $0.21 | ✅ |
| Gemini 3.5 Flash | 2 ✅ | ❌ | timestamps **hallucinated** | $0.29 | ⚠️ content only |
| whisper-diarization (Replicate) | 2 ✅ | ✅ | good, some hallucination | $0.70 | ✅ |
| victor-upmeet/whisperx (Replicate) | 2 ✅ | ❌ | heavy hallucination | $0.77 | ⚠️ |
| Deepgram nova-3 | ✗ 1 only | ✅ | diarization broken here | $0.46 | ✗ |
| Voxtral / MAI / GPT-4o | — | ❌ | text only, no timestamps | $0.18–0.36 | ✗ |
| Deepgram Flux | — | — | WebSocket-only, no batch REST | — | ✗ |
| Google Chirp-3 (OpenRouter) | — | — | provider HTTP 400 | — | ✗ |
| Parakeet (Replicate) | — | — | crashes on 48kHz stereo | — | ✗ |

All 5 project interviews (~28 min total) cost **~$0.10** with AssemblyAI.

## Run it

Requires [Bun](https://bun.sh) and ffmpeg (`brew install ffmpeg` — needed for the OpenRouter MP3 path).

```bash
cp .env.example .env     # add API keys
bun run-all.sh           # batch 1
bun run-batch2.sh        # batch 2 + comparison
```

Outputs: normalized `out/<provider>.json`, raw `out/<provider>.raw.json`, scorecard `COMPARISON.md`.

---

## Using AssemblyAI `universal-3-5-pro` (quickstart)

Async REST: upload → submit → poll. Auth header is `authorization: <KEY>` (lowercase, no "Bearer"). **Times in the response are milliseconds.**

```bash
# 1. upload (raw bytes)
UPLOAD_URL=$(curl -s -X POST https://api.assemblyai.com/v2/upload \
  -H "authorization: $ASSEMBLYAI_API_KEY" \
  --data-binary @audio.wav | jq -r .upload_url)

# 2. submit — note speech_models is PLURAL (singular speech_model is deprecated → 400)
ID=$(curl -s -X POST https://api.assemblyai.com/v2/transcript \
  -H "authorization: $ASSEMBLYAI_API_KEY" -H "content-type: application/json" \
  -d "{\"audio_url\":\"$UPLOAD_URL\",\"speech_models\":[\"universal-3-5-pro\"],\"speaker_labels\":true,\"punctuate\":true,\"format_text\":true,\"language_code\":\"en\"}" \
  | jq -r .id)

# 3. poll until status == "completed"
curl -s https://api.assemblyai.com/v2/transcript/$ID -H "authorization: $ASSEMBLYAI_API_KEY" | jq .status
```

Result fields: `text`, `words: [{text, start, end, speaker}]` (ms), `utterances: [{speaker, start, end, text}]` (ms), `audio_duration` (s). Speakers are letters: `A` = interviewer, `B`/`C` = interviewee(s).

A ready-made wrapper lives in [`transcribe.ts`](transcribe.ts):

```bash
bun transcribe.ts assemblyai-35pro audio.wav   # → out/assemblyai-35pro.json (normalized)
```
