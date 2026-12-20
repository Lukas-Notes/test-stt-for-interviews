# Transcription Model Shootout

Benchmark of 20+ speech-to-text setups (June and December 2026) for **AI-assisted video cutting** of short street interviews (English, mixed accents, clip-on wireless mic). Goal: accurate words + **word-level timestamps** + **speaker diarization**.

**Pick (December 2026 refresh): ElevenLabs Scribe v2** via OpenRouter ($0.22/hr) returns word timestamps, speaker labels and sound tags like `[laughs]`. On a hand-checked minute of the real mic track, it missed 1 of 245 spoken words. AssemblyAI `assemblyai-stt-3-7` ($0.23/hr) missed 46 and Microsoft MAI-Transcribe 2.5 ($0.10/hr) missed 28. Caveat: this is one minute, and the reference started from Scribe's text. Details in [results.md](results.md#hand-checked-reference-on-the-real-mic-track).

📄 [results.md](results.md) — full findings · [AGENTS.md](AGENTS.md) — API how-to & gotchas

## Scorecard

| Model | Speakers | Word ts | Quality | $/hr | Cutting-ready |
|---|:---:|:---:|---|--:|:---:|
| **ElevenLabs Scribe v2** (Dec, OpenRouter) | **✅** | **✅** | **missed 1 of 245 hand-checked words; adds tags like [laughs]** | **$0.22** | **✅ winner** |
| AssemblyAI assemblyai-stt-3-7 (Dec) | 2 ✅ (+ tiny ghost labels) | ✅ | missed 46 of 245 hand-checked words; fastest, 11s | $0.23 | ✅ |
| AssemblyAI universal-3-pro (Dec, deprecated) | 2 ✅ | ✅ | most interviewee words | $0.21+ | ✅ |
| AssemblyAI universal-3-5-pro (Dec, deprecated) | 2 ✅ | ✅ | 11% fewer words than 3-7 | $0.21+ | June winner |
| AssemblyAI universal-3-6-pro (Dec, OpenRouter) | ❌ | ✅ | no diarization in async | ~$0.30 | ⚠️ |
| AssemblyAI universal-2 (Dec) | 2 ✅ | ✅ | misses most interviewee speech | $0.17 | ✗ |
| Deepgram nova-3 (Dec, OpenRouter) | 3 ✅ | ✅ | fewest words (725) | ~$0.26 | ⚠️ |
| MAI-Transcribe 2.5 (Dec, OpenRouter) | ✅ | ✅ | missed 28 of 245 hand-checked words; cheapest | $0.10 | ✅ |
| Voxtral Small / Mini Transcribe 3 (Dec, OpenRouter) | ❌ | ❌ | most words, segment timestamps only | $0.21-0.24 | ⚠️ |
| Grok STT 2.0 (Dec, OpenRouter) | ❌ | ✅ | fewest words (615) | $0.10 | ✗ |
| Gemini Helium (Dec, OpenRouter) | 3 | ❌ | timestamps mostly real now | ~$0.40+ (est.) | ⚠️ content only |
| Gemini Helium as Antigravity agent (Dec) | 3 (guessed) | ❌ | worst drift 163s | n/a | ✗ |
| Gemini 3.5 Flash | 2 ✅ | ❌ | timestamps **hallucinated** | $0.29 | ⚠️ content only |
| whisper-diarization (Replicate) | 2 ✅ | ✅ | good, some hallucination | $0.70 | ✅ |
| victor-upmeet/whisperx (Replicate) | 2 ✅ | ❌ | heavy hallucination | $0.77 | ⚠️ |
| Deepgram nova-3 (June, own API) | ✗ 1 only | ✅ | diarization broken here | $0.46 | ✗ |
| Voxtral / MAI / GPT-4o | — | ❌ | text only, no timestamps | $0.18–0.36 | ✗ |
| Deepgram Flux | — | — | WebSocket-only, no batch REST | — | ✗ |
| Google Chirp-3 (OpenRouter) | — | — | provider HTTP 400 | — | ✗ |
| Parakeet (Replicate) | — | — | crashes on 48kHz stereo | — | ✗ |

All 5 project interviews (~28 min total) cost **~$0.11** with AssemblyAI. Test audio and transcripts are not published, to protect the interviewees' privacy.

## Run it

Requires [Bun](https://bun.sh) and ffmpeg (`brew install ffmpeg` — needed for the OpenRouter MP3 path).

```bash
cp .env.example .env     # add API keys
bun run-all.sh audio.wav     # batch 1
bun run-batch2.sh audio.wav  # batch 2 + comparison
bun transcribe.ts ord:elevenlabs/scribe-v2 audio.wav   # just the winner (needs OPENROUTER_API_KEY)
```

Outputs: normalized `out/<provider>.json`, raw `out/<provider>.raw.json`, scorecard `COMPARISON.md`.

---

## Using AssemblyAI `assemblyai-stt-3-7` (quickstart)

Async REST: upload → submit → poll. Auth header is `authorization: <KEY>` (lowercase, no "Bearer"). **Times in the response are milliseconds.**

```bash
# 1. upload (raw bytes)
UPLOAD_URL=$(curl -s -X POST https://api.assemblyai.com/v2/upload \
  -H "authorization: $ASSEMBLYAI_API_KEY" \
  --data-binary @audio.wav | jq -r .upload_url)

# 2. submit — note speech_models is PLURAL (singular speech_model is deprecated → 400)
ID=$(curl -s -X POST https://api.assemblyai.com/v2/transcript \
  -H "authorization: $ASSEMBLYAI_API_KEY" -H "content-type: application/json" \
  -d "{\"audio_url\":\"$UPLOAD_URL\",\"speech_models\":[\"assemblyai-stt-3-7\"],\"speaker_labels\":true,\"punctuate\":true,\"format_text\":true,\"language_code\":\"en\"}" \
  | jq -r .id)

# 3. poll until status == "completed"
curl -s https://api.assemblyai.com/v2/transcript/$ID -H "authorization: $ASSEMBLYAI_API_KEY" | jq .status
```

Result fields: `text`, `words: [{text, start, end, speaker}]` (ms), `utterances: [{speaker, start, end, text}]` (ms), `audio_duration` (s). Speakers are letters: `A` = interviewer, `B`/`C` = interviewee(s).

A ready-made wrapper lives in [`transcribe.ts`](transcribe.ts):

```bash
bun transcribe.ts assemblyai-37 audio.wav   # → out/assemblyai-37.json (normalized)
```
