# AGENTS.md — Transcription API Reference & How-To

Working notes for an AI agent (or human) picking this project back up. Everything here was learned by actually calling the APIs in June 2026 (refreshed December 2026) — including the parts the docs got wrong. Read this before writing new transcription code.

> **Convention:** This file is the canonical doc. `CLAUDE.md` is a symlink to it.

---

## What this is

An experiment to find the best speech-to-text provider for AI-assisted video cutting of short street interviews (clip-on wireless mic, English with various European accents). The decision: **ElevenLabs Scribe v2 via OpenRouter** (`ord:elevenlabs/scribe-v2`), after a hand-checked minute on the real mic track on 2026-12-20. Microsoft MAI-Transcribe 2.5 is the budget option and AssemblyAI `assemblyai-stt-3-7` the fallback (June pick `universal-3-5-pro` was deprecated 2026-11-17; it still ran on 2026-12-19). See `results.md` for the full comparison, `README.md` for the short version.

The harness:
- `transcribe.ts` — one Bun script, dispatches to any provider, writes a **normalized** JSON + the **raw** API response.
- `compare.ts` — folds all `out/*.json` into a scorecard → `COMPARISON.md`.
- `agreement.ts` — word-level disagreement (WER) between transcripts in `out/`. Agreement, not accuracy. Tags like `[laughs]` are stripped before counting.
- `reference.ts` — accuracy against a hand-made reference. `bun reference.ts [audio] [startSec]` serves a local page (audio + transcripts side by side) and saves what you type to `out/reference.json`; `bun reference.ts score` scores every model against it. A reference typed as key words favours the model that writes least: type every spoken word.
- Score a model on fresh runs, never on the run the reference was typed over: that run scored 2.9% here and four later runs of the same model 7.8-9.4%. Models that return different text per run (Scribe) need more than one run.
- `consensus.ts` — no reference? Let 3+ models vote: per model, words it missed that two others heard, and words only it heard.
- `ai-reference.ts` — asks audio-capable LLMs on OpenRouter for a listening transcript of a clip; the page shows them as extra columns.
- `ZDR=1` on `transcribe.ts` sends `provider: {"zdr": true}` to OpenRouter, so the request only routes to zero-data-retention endpoints. In multipart it must be a JSON string (`provider={"zdr":true}`); the bracket form `provider[zdr]=true` is silently ignored.
- `OUT_DIR=<dir>` on any of these keeps runs on another audio track apart (the mic-track runs live in `out/mic`).
- `live.ts` — streams a recorded file to a realtime model on OpenRouter (`wss://openrouter.ai/api/alpha/realtime`). Used for `elevenlabs/scribe-v3-live`: word timestamps, no speaker labels.
- `convert-mp3.ts` — WAV → MP3 192 kbps (needed for OpenRouter, which wants base64 audio).
- `run-all.sh <audio>`, `run-batch2.sh <audio>` — run providers in parallel, then compare.

**Prerequisites:**
- **Bun** (global) — runtime. Bun auto-loads `.env` from the cwd, no dotenv needed.
- **ffmpeg** — required for the MP3 conversion (OpenRouter path only). Install with `brew install ffmpeg` if missing.

---

## Environment / keys

Create `.env` in this folder (see `.env.example`):

```
REPLICATE_API_TOKEN=r8_...
DEEPGRAM_API_KEY=...
ASSEMBLYAI_API_KEY=...
OPENROUTER_API_KEY=sk-or-...
HUGGING_FACE_TOKEN=hf_...      # only for victor-upmeet/whisperx diarization
```

Never commit `.env`. `.gitignore` it before pushing to GitHub (and the giant `*.MP4`/`*.WAV` files, and `out/*.raw.json` if you don't want them in the repo).

---

## The normalized schema

Every provider in `transcribe.ts` is mapped to one shape so `compare.ts` and any downstream cutter can treat them uniformly:

```ts
{
  provider: string,          // our label, e.g. "assemblyai-35pro"
  model: string,             // the actual model id
  audio: string,             // input path
  audio_duration: number,    // seconds (null if provider doesn't report it)
  num_speakers: number|null, // distinct speakers detected
  text: string,              // full transcript
  segments: [{ start, end, speaker, text }],   // seconds; speaker may be null
  words: [{ start, end, speaker, word }] | null, // seconds; null if no word ts
  wall_seconds: number,      // our measured processing time
}
```

Raw responses are always saved to `out/<provider>.raw.json` so nothing is lost in normalization.

---

## Provider playbook

### AssemblyAI (June's pick, now the fallback)

REST, async (submit → poll). Direct file upload, no base64 needed.

```
POST https://api.assemblyai.com/v2/upload          # raw bytes, returns { upload_url }
POST https://api.assemblyai.com/v2/transcript      # { audio_url, speech_models, speaker_labels, ... } → { id }
GET  https://api.assemblyai.com/v2/transcript/{id}  # poll until status=="completed"
```

Auth header: `authorization: <KEY>` (lowercase, **no** "Bearer").

Submit body that works:
```json
{
  "audio_url": "<from upload>",
  "speech_models": ["assemblyai-stt-3-7"],
  "speaker_labels": true,
  "punctuate": true,
  "format_text": true,
  "language_code": "en"
}
```

**Accepted `speech_models` (Dec 2026):** `assemblyai-stt-3-7`, `universal-2`, and the deprecated `universal-3-5-pro` / `universal-3-pro` (still running, retirement date not announced). `best` routes to 3-7, `universal` to universal-2. `slam-1`, `nano` and `universal-3-6-pro` are rejected (3-6-pro is a streaming/Sync model; OpenRouter serves it as `assemblyai/universal-3-6-pro`, with word timestamps but no diarization). Run any id with `bun transcribe.ts assemblyai:<model id> audio.wav`.

**GOTCHA:** the singular `speech_model` param is **deprecated** and returns HTTP 400. Use plural `speech_models: ["assemblyai-stt-3-7"]`; list `"universal-2"` after it for automatic fallback on languages 3-7 does not cover. `universal-3-5-pro` and `universal-3-pro` were deprecated 2026-11-17 (still accepted on 2026-12-19). To use the default "best" model, omit the field entirely.

Response: `text`, `words: [{text, start, end, speaker}]` (ms!), `utterances: [{speaker, start, end, text, words}]` (ms!), `audio_duration` (seconds). **Times are in milliseconds — divide by 1000.** Speaker labels are letters: "A", "B", …

Pricing: $0.21/hr of audio + $0.02/hr for speaker labels (December 2026). Both `assemblyai-stt-3-7` and `universal-3-5-pro` took 10-12s for 7.5 min in December (42s in June).

### Deepgram

REST, synchronous. Direct file POST.

```
POST https://api.deepgram.com/v1/listen?model=nova-3&smart_format=true&punctuate=true&diarize=true&utterances=true&language=en
```

Auth header: `Authorization: Token <KEY>`. Body: raw audio bytes, `Content-Type: audio/wav`.

Response path: `results.channels[0].alternatives[0]` → `transcript`, `words: [{word, punctuated_word, start, end, speaker}]` (seconds). Utterances at `results.utterances[]`. Duration at `metadata.duration`.

**GOTCHAS:**
- **Diarization collapsed to 1 speaker** on our 48 kHz stereo interview. Words/timestamps fine, but `diarize` produced a single speaker. Not reliable for our use case.
- **Deepgram Flux** (`flux-general-en`) is **WebSocket-only** — `wss://api.deepgram.com/v2/listen?...&encoding=linear16&sample_rate=16000`. The REST `/v2/listen` POST returns HTTP 405. It's a real-time conversational-agent model, not for batch files. Don't try to use it for file transcription.

Pricing: nova-3 pre-recorded ≈ $0.46/hr.

### Replicate (whisper-diarization, whisperx, gpt-4o, parakeet)

REST, async (create prediction → poll). Three-step: upload file → look up model → run.

```
POST https://api.replicate.com/v1/files                       # multipart field "content" → { urls: { get } }
GET  https://api.replicate.com/v1/models/{owner}/{name}        # read latest_version.id + input schema
POST https://api.replicate.com/v1/predictions                 # { version, input } → poll urls.get
```

Auth header: `Authorization: Bearer <TOKEN>`.

**GOTCHA — the endpoint depends on model type:**
- **Community models** (thomasmol, victor-upmeet, nvidia, …): must POST to `/v1/predictions` with `{ "version": "<latest_version.id>", "input": {...} }`. Using `/v1/models/{slug}/predictions` returns **HTTP 404**.
- **Official models** (a few first-party ones): can use `/v1/models/{slug}/predictions` without a version.
- `transcribe.ts` handles this automatically: if `latest_version.id` exists, it uses the versioned endpoint.

**Finding the audio input field:** field names vary (`file`, `audio_file`, `audio`, `file_url`). `transcribe.ts` fetches the model's live OpenAPI schema (`latest_version.openapi_schema.components.schemas.Input.properties`) and picks the audio field automatically. Per-model defaults observed:
- `thomasmol/whisper-diarization` → `file` (also accepts `file_url`, `file_string`). Output: `{ segments: [{speaker, start, end, text, words}], num_speakers, language }`. Good diarization + word ts. ~$0.70/hr.
- `victor-upmeet/whisperx` → `audio_file`. Extra: `diarization: true`, `huggingface_access_token: <HF token>`. **GOTCHA:** the field is `huggingface_access_token`, NOT `hf_token`. Output segments are huge (~20s) with **no word-level timestamps** in this config. ~$0.77/hr.
- `openai/gpt-4o-transcribe` → `audio_file`. Output is an **array of token strings** (streamed) — join them; **no timestamps** exist. Schema has only `audio_file, language, prompt, temperature` (no `timestamp_granularities`).
- `nvidia/parakeet-rnnt-1.1b` → `audio_file`. **Crashes** on 48 kHz stereo (`torchaudio` "Invalid argument"). Needs 16 kHz mono — would require ffmpeg resampling first.

Replicate billing is per **compute-second**; the model page shows a typical "cost per run". Costs scale with audio length.

Use `Prefer: wait=60` on the create call to block up to 60s; for longer audio, poll `prediction.urls.get` until `status` is `succeeded`/`failed`/`canceled`.

### OpenRouter — STT endpoint (Voxtral, MAI, Chirp-3)

REST, synchronous. **Base64 audio in JSON.**

```
POST https://openrouter.ai/api/v1/audio/transcriptions
Authorization: Bearer <OPENROUTER_API_KEY>
Content-Type: application/json
{
  "model": "mistralai/voxtral-mini-transcribe",
  "language": "en",
  "input_audio": { "data": "<base64 raw bytes, NOT a data URI>", "format": "mp3" }
}
```

Response: `{ text, usage: { seconds, cost, ... } }`.

**GOTCHAS:**
- **June 2026, out of date (see [OpenRouter STT (Dec 2026)](#openrouter-stt-dec-2026)): text only, no timestamps, no diarization.** The endpoint schema has no `include`/`timestamp_granularity` params and the response has no segments/words. Fine for accuracy spot-checks; useless for cutting.
- `input_audio.data` must be **raw base64**, not a `data:` URI.
- `usage.cost` gives the **actual** USD charged — handy ground truth. Observed: Voxtral $0.18/hr, MAI $0.36/hr.
- `google/chirp-3` returned **HTTP 400 "Provider returned 400"** for every request (even with a tiny valid WAV). Provider-side issue; couldn't get a transcript.

### OpenRouter — chat completions with audio (Gemini)

For LLM-based transcription, use the **chat** endpoint with an `input_audio` content block, not the STT endpoint.

```
POST https://openrouter.ai/api/v1/chat/completions
{
  "model": "google/gemini-3.5-flash",
  "messages": [{
    "role": "user",
    "content": [
      { "type": "input_audio", "input_audio": { "data": "<base64>", "format": "mp3" } },
      { "type": "text", "text": "Transcribe with speaker labels and timestamps, output JSON: {...}" }
    ]
  }],
  "temperature": 0
}
```

Response: `choices[0].message.content` is a string — prompt it to emit JSON and parse it (strip ``` fences; the model sometimes wraps or appends prose, so try the whole string then the largest `{...}` match).

**GOTCHA — model ids drift.** `google/gemini-2.5-flash` was wrong by June 2026; the live id was `google/gemini-3.5-flash`. List models to confirm: `GET https://openrouter.ai/api/v1/models` then filter `.data[].id` (a single-model `GET /v1/models/{id}` returned null for these — use the list).

**BIG CAVEAT:** Gemini **hallucinates** both timestamps (round numbers: 5.0, 15.0, 24.0…) and occasionally **dialogue that isn't in the audio**. Excellent for understanding *what the conversation is about*; do NOT use its timestamps for cuts.

---

## Audio conversion (for OpenRouter only)

**ffmpeg is required.** If it's missing, install it:

```bash
brew install ffmpeg
```

OpenRouter needs base64 audio; an 82 MB WAV is too big to base64 inline, so we transcode to MP3 192 kbps mono (~11 MB):

```bash
bun convert-mp3.ts input.wav output.mp3   # → ffmpeg -i input.wav -ac 1 -b:a 192k output.mp3
```

`convert-mp3.ts` checks for ffmpeg on startup and exits with the brew hint if it's not found.

**Notes:**
- Source WAVs are 48 kHz stereo; AssemblyAI/Deepgram/Replicate accept them **as-is** — only the OpenRouter (base64) path needs the MP3 step. Parakeet would need a 16 kHz mono conversion (`ffmpeg -i in.wav -ac 1 -ar 16000 out.wav`).
- Earlier versions of this harness used `afconvert` + `@breezystack/lamejs` because ffmpeg wasn't installed. That path was messy (macOS `afconvert` can't write MP3 directly; the stock `lamejs@1.2.1` is broken with `ReferenceError: MPEGMode is not defined`). **Don't go back to it — just install ffmpeg.**

---

## OpenRouter STT (Dec 2026)

`POST /api/v1/audio/transcriptions` now returns `segments` and `words` with `response_format: "verbose_json"` (plus `timestamp_granularities` or `diarize: true` where the model supports them; check `GET /api/v1/audio/transcriptions/models/<model>`). Base64 JSON over ~10 MB is rejected for Deepgram (`does not support large audio inputs`): send multipart `file` instead (25 MB cap). Upstream times out after 60s per request. `or-nova3` and `or-aai-36pro` in `transcribe.ts` use this, and so do the generic `or:<model>` (word + segment timestamps), `ord:<model>` (diarize) and `ors:<model>` (segments only: Voxtral 3 rejects word granularity). Model ids with `/` write to nested folders under `out/`.

---

## Source media facts

5 street interviews recorded in March 2026 on a clip-on wireless mic, 3:41 to 7:28 each, 48 kHz stereo 16-bit WAV, ≈ 28.6 min ≈ 0.48 hr in total. Mixed accents (Danish, French, British, Norwegian). The benchmark clip is the longest one: an interviewer and two interviewees. Speaker A = interviewer, B (and C) = interviewee(s).

The audio and transcripts are not in this repo, to protect the interviewees' privacy. Run the harness on your own recording.

---

## Next step (not yet built)

Transcribe all 5 mic tracks with ElevenLabs Scribe v2 (AssemblyAI `assemblyai-stt-3-7` as the fallback), then build a cut-proposal layer that reads the diarized JSON and uses an LLM to suggest clips (topic clusters, hooks, clean endings). Gemini can ride along as a content-understanding pass — timestamps from the transcript, themes from Gemini.
