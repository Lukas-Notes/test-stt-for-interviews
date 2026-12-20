# Transcription Model Shootout

I film short street interviews and cut them into clips with AI help. To cut cleanly, I need a transcript with accurate words, a timestamp on every word, and a label for who is speaking (diarization). This repo is my benchmark of 20+ speech-to-text setups from June and December 2026.

## The answer

**Pick: ElevenLabs Scribe v2** through OpenRouter ($0.22/hr, zero-data-retention endpoint available). It returns word timestamps, speaker labels, and sound tags like `[laughs]`. On a hand-checked minute of the real mic track, four fresh runs scored 7.8-9.4% word error rate (WER) and missed 4 to 9 of 245 spoken words.

- **Budget option:** Microsoft MAI-Transcribe 2.5 through OpenRouter ($0.10/hr, zero-data-retention endpoint available). It missed 28 of 245 words (16.3% WER).
- **Fallback:** AssemblyAI `assemblyai-stt-3-7` ($0.23/hr). It missed 46 of 245 words (23.7% WER). I still use it for everything outside video editing.

**Honest limits:** The hand check covers one minute of one interview. I typed the full reference over one Scribe run. That run scores 2.9%, which is too flattering to quote, and the reference still leans Scribe's way. Scribe gives slightly different text on each run, and the other two models were run once each. Speaker labels were not hand-checked.

Full findings live in [results.md](results.md) (jump straight to the [hand-checked mic test](results.md#hand-checked-reference-on-the-real-mic-track)). API details and gotchas live in [AGENTS.md](AGENTS.md).

## How I got here

- **June 2026 (2026-06-27):** I tested 14 speech-to-text models on one 7:28 street interview and picked AssemblyAI `universal-3-5-pro`.
- **December 2026 (2026-12-19 to 2026-12-20):** I was writing a blog post about how I edit street interviews with AI and wanted to link this repo. Before linking it, I checked whether the June result still held. That check turned into a full refresh over two days:
  1. **Re-ran AssemblyAI.** `assemblyai-stt-3-7` is the new flagship, and the June winner (`universal-3-5-pro`) is deprecated.
  2. **Tested the top of the public ranking.** I ran the top models from the Artificial Analysis ranking that OpenRouter offers, so one API key covered every vendor. The models disagreed with each other on a third to half of the words.
  3. **Built a local listening page.** To find out who was right, I built `reference.ts` so I could listen to one minute and type what was really said.
  4. **Found the wrong audio track.** While listening, I realised the test audio was the camera's noisy backup track. The video file also holds the real clip-on wireless mic track. On the mic track, disagreement between models dropped from 45-65% to 8-20%.
  5. **Checked the minute twice.** My first hand reference only wrote down the key words. Against it, AssemblyAI looked best (13.9% WER, Scribe 34.5%). Listening again on good earphones, I found Scribe's "extra" words were really spoken. A second, full verbatim reference flipped the ranking: Scribe v2 7.8-9.4% on fresh runs (2.9% on the run I corrected), MAI-Transcribe 2.5 16.3%, AssemblyAI 23.7%.
  6. **Cross-checked on two more interviews.** Four models voted on two more interviews. Of the three that can drive cuts, AssemblyAI missed the most confirmed words, and MAI-Transcribe 2.5 kept up with Scribe.
  7. **Tested Scribe v3.** Scribe v3 exists (released 2026-11-10), but on 2026-12-20 OpenRouter only had the realtime `scribe-v3-live`. Streaming the test minute to it gave 14.3% WER and no speaker labels, so it does not replace batch Scribe v2.

## What I learned

- **Use the real mic track.** The camera's noisy backup track drove 45-65% disagreement between models. Switching to the real clip-on mic track dropped disagreement to 8-20%.
- **A key-words reference is biased.** Writing down only the main words rewards the model that writes the least. For video cutting, a missed sentence looks like silence and puts a cut in the middle of speech.
- **Models that agree are not proof.** Agreement scores and model votes measure consensus, not truth. Only listening closely on good earphones showed which words were really spoken.
- **Check zero data retention.** Both Scribe v2 and MAI-Transcribe 2.5 have zero-data-retention endpoints on OpenRouter (`ZDR=1`), so you can enforce it per request.

## Scorecard

The first 12 rows (marked `Dec`) are from the December 2026 refresh. The last 8 rows are from June 2026, kept as written.

| Model | Speakers | Word ts | Quality | $/hr | Cutting-ready |
|---|:---:|:---:|---|--:|:---:|
| **ElevenLabs Scribe v2** (Dec, OpenRouter) | **✅** | **✅** | **missed 4-9 of 245 hand-checked words; adds tags like [laughs]** | **$0.22** | **✅ winner** |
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

All 5 project interviews (~28 min total) cost **~$0.11** with AssemblyAI. Test audio and transcripts are not in this repo, to protect the people interviewed.

## What is in this repo

June's numbers are kept as they were written in June.

- [`README.md`](README.md) - summary, pick, and timeline of the experiment.
- [`results.md`](results.md) - full December 2026 and June 2026 findings, tables, and notes.
- [`AGENTS.md`](AGENTS.md) - API reference, request shapes, and gotchas found while calling each provider.
- [`COMPARISON.md`](COMPARISON.md) - raw scorecard generated by `compare.ts`.
- [`transcribe.ts`](transcribe.ts) - runs one audio file against any supported provider and saves normalized JSON plus the raw response in `out/`.
- [`reference.ts`](reference.ts) - serves a local listening page to type a one-minute reference transcript and scores every model against it.
- [`ai-reference.ts`](ai-reference.ts) - asks audio-capable LLMs on OpenRouter for a verbatim transcript to display alongside models in `reference.ts`.
- [`consensus.ts`](consensus.ts) - lets three or more models vote to count words each model missed or heard alone.
- [`agreement.ts`](agreement.ts) - computes word-level disagreement (WER) between transcripts in `out/`.
- [`live.ts`](live.ts) - streams a recorded file at real-time pace to a realtime speech model on OpenRouter (used to test `scribe-v3-live`).
- [`compare.ts`](compare.ts) - combines normalized JSON files in `out/` into `COMPARISON.md`.
- [`convert-mp3.ts`](convert-mp3.ts) - converts WAV to 192 kbps mono MP3 with ffmpeg for OpenRouter.
- [`run-all.sh`](run-all.sh) - runs batch 1 providers in parallel, then builds `COMPARISON.md`.
- [`run-batch2.sh`](run-batch2.sh) - runs batch 2 providers in parallel, then builds `COMPARISON.md`.

## Run it yourself

Requires [Bun](https://bun.sh) and ffmpeg (`brew install ffmpeg`, needed for the OpenRouter MP3 path).

```bash
cp .env.example .env     # add API keys
bun transcribe.ts ord:elevenlabs/scribe-v2 audio.wav   # just the winner (needs OPENROUTER_API_KEY)
bun run-all.sh audio.wav     # batch 1
bun run-batch2.sh audio.wav  # batch 2 + comparison
```

Outputs: normalized `out/<provider>.json`, raw `out/<provider>.raw.json`, scorecard `COMPARISON.md`.

### Using AssemblyAI `assemblyai-stt-3-7` (quickstart)

For direct AssemblyAI runs, or API details for any other provider, see [AGENTS.md](AGENTS.md). AssemblyAI uses async REST: upload, submit, then poll. Auth header is `authorization: <KEY>` (lowercase, no "Bearer"). **Times in the response are milliseconds.**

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
