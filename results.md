# Transcription Model Experiment — Full Results

**Date:** June 2026
**Goal:** Find the best transcription provider for AI-assisted interview cutting. Needs accurate words, accurate **word-level timestamps** (for frame-precise cuts), and **diarization** (who said what — interviewer vs. interviewee).
**Test audio:** `DJI_20260314144745_0003_D.WAV` — the longest interview (7:26, two British girls, 48 kHz stereo, 82 MB). Picked because the longest, most conversational clip stresses diarization and timestamp drift the hardest.

---

## Scorecard (all 14 models attempted)

| Provider | Model | Speakers | Word ts | Seg ts | Quality | $/hr audio | Wall (7.5min) | Cutting-ready |
|---|---|:---:|:---:|:---:|---|--:|--:|:---:|
| **AssemblyAI** | **universal-3-5-pro** | **2 ✅** | **✅** | **✅** | **Excellent** | **$0.21** | **42s** | **✅ WINNER** |
| AssemblyAI | universal-3-pro | 2 ✅ | ✅ | ✅ | Excellent | $0.21 | 42s | ✅ |
| AssemblyAI | universal (old) | 2 ✅ | ✅ | ✅ | Excellent | $0.21 | 100s | ✅ |
| Gemini 3.5 Flash | google/gemini-3.5-flash (OR chat) | 2 ✅ | ❌ | ✅ | Plausible but ts **invented** | $0.29 | 68s | ⚠️ content only |
| WhisperX (existing baseline) | whisperx | — | ✅ | ✅ | Good | ~$0.40 | — | ✅ no diarization |
| whisper-diarization | thomasmol/whisper-diarization (Replicate) | 2 ✅ | ✅ | ✅ | Good, some hallucinations | $0.70 | 74s | ✅ |
| WhisperX | victor-upmeet/whisperx (Replicate) | 2 ✅ | ❌ | ✅ | Heavy hallucinations, 20s blobs | $0.77 | 70s | ⚠️ |
| Deepgram | nova-3 | ✗ **1 only** | ✅ | ✅ | Diarization broken on this audio | $0.46 | 49s | ✗ |
| Voxtral | mistralai/voxtral-mini-transcribe (OR STT) | — | ❌ | ❌ | Good text, no timestamps | $0.18 | 35s | ✗ text only |
| MAI | microsoft/mai-transcribe-1.5 (OR STT) | — | ❌ | ❌ | OK text, no timestamps | $0.36 | 44s | ✗ text only |
| GPT-4o | openai/gpt-4o-transcribe (Replicate) | — | ❌ | ❌ | Good text, no timestamps | n/a | 147s | ✗ text only |
| Deepgram Flux | flux-general-en | — | — | — | **WebSocket-only**, no batch REST | — | — | ✗ N/A |
| Google Chirp-3 | google/chirp-3 (OR STT) | — | — | — | Provider returns HTTP 400 | — | — | ✗ unavailable |
| Parakeet | nvidia/parakeet-rnnt-1.1b (Replicate) | — | — | — | Crashes on 48 kHz stereo WAV | — | — | ✗ needs 16k mono |

`$/hr audio` = USD per hour of audio transcribed. `Wall` = real time to process the 7.5-min file.
OR = OpenRouter. Voxtral/MAI costs are **actual** values returned in the OpenRouter `usage.cost` field; others are from public pricing pages (June 2026).

---

## Key findings

### 1. AssemblyAI is the clear winner
- **Cleanest diarization.** Correctly splits Speaker A (interviewer) from Speaker B (interviewee) with natural turn boundaries. Sample at 1:00 reads `[A] Okay, next question. What makes a guy creepy? [B] Weirdness…` — exactly the turn structure needed to propose cuts.
- **Fastest in the "good" tier** — 42s for a 7.5-min file (`universal-3-pro` / `universal-3-5-pro` are ~2.4× faster than the old `universal`).
- **Cheapest of the diarizing options** at $0.21/hr — all 5 interviews cost **~$0.10 total**.
- `universal-3-pro` and `universal-3-5-pro` were near-identical in quality; **going with `universal-3-5-pro`** as the "best" tier.

### 2. Deepgram nova-3 diarization is broken on this audio
Consistently collapsed everything to **one speaker** (`S0`) across two separate runs, and had transcription errors ("agitic" for "adjective"). The 48 kHz stereo source may confuse its diarizer. Word timestamps are fine, but no diarization = not usable here.

### 3. Gemini 3.5 Flash hallucinates timestamps — and even dialogue
Gemini (via OpenRouter chat completions with audio attachment) produces *beautiful-looking* speaker-tagged JSON, but it's an LLM guessing. It **invented dialogue that isn't in the audio** (e.g. `[A] "Oh, I thought you meant like it was the same person"` and `[B] "It's like a trend in the UK"`). Timestamps are round-numbered guesses (5.0, 15.0, 24.0…). **Great as a content/topic-understanding layer on top of a real transcript, useless as the timestamp source for cutting.**

### 4. OpenRouter's STT endpoint is text-only
`/api/v1/audio/transcriptions` returns `{ text, usage }` — **no timestamps, no diarization**, regardless of model. So Voxtral, MAI, and Chirp-3 can only ever be accuracy spot-checks, never cutting sources. Of these, Voxtral had the fewest hallucinations and was cheapest ($0.18/hr).

### 5. Replicate community models work but cost 3–4× more
`thomasmol/whisper-diarization` is a solid fallback (real diarization + word ts) but more hallucination-prone than AssemblyAI and pricier ($0.70/hr vs $0.21). `victor-upmeet/whisperx` emits giant 20-second segments with no word-level timestamps in this config and the worst hallucinations.

### 6. Dead ends, documented so we don't retry them
- **Deepgram Flux** is a real-time conversational model — WebSocket (`wss://`) only. Returns HTTP 405 on the REST `/v2/listen` POST. Not for batch file transcription.
- **Parakeet** wants 16 kHz mono; chokes on our 48 kHz stereo WAV with a torchaudio error. Would need ffmpeg resampling first (`ffmpeg -i in.wav -ac 1 -ar 16000 out.wav`).
- **GPT-4o-transcribe** on Replicate streams plain text tokens — no timestamp option exists in its schema.

---

## Cost to transcribe the whole project

**Total audio across all 5 interviews: 1,718s ≈ 28.6 min ≈ 0.48 hr.**

| Option | $/hr | All 5 interviews |
|---|--:|--:|
| AssemblyAI universal-3-5-pro | $0.21 | **~$0.10** |
| Gemini 3.5 Flash (content layer) | $0.29 | ~$0.14 |
| whisper-diarization (Replicate) | $0.70 | ~$0.34 |

At these volumes cost is irrelevant — pick on quality. AssemblyAI wins on both.

---

## Recommendation

1. **Transcribe all 5 interviews with AssemblyAI `universal-3-5-pro`** (`speech_models: ["universal-3-5-pro"]`, `speaker_labels: true`).
2. Optionally run **Gemini 3.5 Flash** as a second pass for *topic/theme understanding only* — never trust its timestamps.
3. Build the cut-proposal layer on top of the normalized AssemblyAI JSON (Speaker A = interviewer/Lukas, Speaker B = interviewee).

---

## Reproducing this experiment

```bash
cd experiment
cp .env.example .env        # fill in keys
bun run-all.sh              # batch 1: deepgram, assemblyai, whisper-diarization, whisperx, gpt-4o, parakeet
bun run-batch2.sh           # batch 2: deepgram variants, assemblyai pro tiers, OR STT models, gemini
bun compare.ts ../DJI_20260314144745_0003_D.transcription.json   # regenerate COMPARISON.md
```

Per-provider raw API responses are saved in `out/<provider>.raw.json`; normalized outputs in `out/<provider>.json`. See `AGENTS.md` for full API details.
