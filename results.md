# Transcription Model Experiment — Full Results

**Date:** June 2026, refreshed December 2026
**Goal:** Find the best transcription provider for AI-assisted interview cutting. Needs accurate words, accurate **word-level timestamps** (for frame-precise cuts), and **diarization** (who said what — interviewer vs. interviewee).
**Test audio:** the longest of five street interviews (7:28, one interviewer and two interviewees, 48 kHz stereo, 82 MB). The audio is not published, to protect the interviewees' privacy. Picked because the longest, most conversational clip stresses diarization and timestamp drift the hardest.

---

## December 2026 refresh

Re-run on 2026-12-19 on the same clip, as a 44.1 kHz mono WAV (AssemblyAI direct) or a 192 kbps MP3 made from it (OpenRouter). June used the original 48 kHz stereo file.

### AssemblyAI models, head to head

| Model | Status (Dec 2026) | Words | Interviewee words¹ | Word ts | Wall | $/hr |
|---|---|--:|--:|:--:|--:|--:|
| **`assemblyai-stt-3-7`** | **current flagship** | **1,025** | **352** | ✅ | **10.7s** | **$0.23** |
| `universal-3-pro` | deprecated 2026-11-17, still runs | 1,096 | 420 | ✅ | 13.1s | $0.21 + diarization |
| `universal-3-5-pro` | deprecated 2026-11-17, still runs | 914 | 357 | ✅ | 14.2s | $0.21 + diarization |
| `universal-3-6-pro` (via OpenRouter) | streaming/Sync model, not accepted by AssemblyAI's async API | 1,073 | no diarization | ✅ | 7.4s | ~$0.30 |
| `universal-2` | current, budget | 646 | 125 | ✅ | 13.4s | $0.17 |

¹ Words on any speaker label other than the interviewer's. The mic sits on the interviewer, so interviewee speech is the hard part.

- **3-7 is the pick.** It is the current model, the fastest of the diarizing ones, and AssemblyAI reports better diarization and word timing than 3-5-pro (cpWER 24.0% vs 29.3%, median word-start error 39 ms vs 57 ms, on their own sets).
- **Deprecated 3-pro still picks up the most interviewee words** here (420 vs 352). Without a hand-checked reference, that could be better recall or more guessing.
- **`universal-2` misses most of the interviewees** (125 words). Don't use it for street audio.
- `best` now routes to 3-7 and `universal` to universal-2. `slam-1`, `nano` and `universal-3-6-pro` are rejected by the async API.
- All AssemblyAI models still put both interviewees on one label, plus a few ghost labels of a handful of words.

### Other vendors

| Entrant | Words | Speakers | Word ts | Wall | $/hr | Verdict |
|---|--:|---|:--:|--:|--:|:--:|
| Deepgram `nova-3` via OpenRouter (`diarize: true`) | 725 | 3 (447 / 147 / 131 words) | ✅ | 8.4s | ~$0.26 | ⚠️ diarizes now, hears fewest words |
| Gemini Helium via OpenRouter | 1,017 | interviewer + 2 interviewee labels (not checked by ear) | ❌ | 84s | ~$0.40+ (est.) | ⚠️ content layer |
| Gemini Helium as an Antigravity agent | 1,123 | 3, assigned from context | ❌ | 108s | n/a | ✗ |

- **Deepgram nova-3 diarizes through OpenRouter** (it collapsed to one speaker via its own API in June). It needs multipart upload: OpenRouter rejects base64 JSON for long audio on Deepgram.
- **OpenRouter's STT endpoint now returns word timestamps** with `response_format: "verbose_json"`, so June's "text only" finding is out of date for models that support it.
- **Gemini Helium mostly stopped inventing.** 79 of its 91 segments of four or more words share at least 60% of their words with what AssemblyAI heard within 30s. Where its first three words could be matched (60 of 126 segments), starts land within 0.6s 90% of the time. Still no word timestamps.
- **An Antigravity agent "listening" with Helium is not native audio.** Its `read_file` turns audio into a 1-second-timestamped text stream first, and the agent guesses speakers from context. Worst drift was 163s.

### Top of the public ranking, on this clip

All through OpenRouter, so one key covers them (no sign-up per vendor). Alibaba Fun-ASR (#1 on Artificial Analysis) and ElevenLabs Scribe v3 (#2) are not on OpenRouter; Scribe v2 (#8) stands in.

| Model (AA rank) | Words | Speakers (words per label) | Word ts | Wall | $/hr (actual) |
|---|--:|---|:--:|--:|--:|
| ElevenLabs Scribe v2 (#8) | 1,339 | 744 / 508 / 67 / 18 / 2 | ✅ | 19.3s | $0.22 |
| Microsoft MAI-Transcribe 2.5 (#3) | 1,242 | 700 / 543 / 74 / 31 / 27 | ✅ | 10s | $0.10 |
| Mistral Voxtral Small Transcribe 3 (#4) | 1,388 | no diarization | ❌ segments only | 21.2s | $0.24 |
| Mistral Voxtral Mini Transcribe 3 (#7) | 1,354 | no diarization | ❌ segments only | 18.8s | $0.21 |
| xAI Grok STT 2.0 (#10) | 615 | no diarization | ✅ | 8s | $0.10 |

- **The leaderboard models hear 20-35% more words than AssemblyAI 3-7** (1,240-1,390 vs 1,025), close to the 1,310-1,330 that Whisper-based models produced in June. Either AssemblyAI drops quiet interviewee speech, or these models add words. Scribe v2 puts about 590 words on interviewee labels vs AssemblyAI's 352.
- **Scribe v2 and MAI-Transcribe 2.5 are the only ones that give word timestamps and speaker labels** besides AssemblyAI and Deepgram, so they are the real challengers for cutting. Which label is the interviewer was not checked by ear.
- **The models fall into two camps.** The leaderboard models (Scribe, MAI, Voxtral) agree with each other more (42-51% disagreement) than with AssemblyAI (45-65%). AssemblyAI, Gemini Helium and Deepgram form the other camp. Only a hand-checked reference can say which camp is right.
- **Voxtral 3 gives no word timestamps** through OpenRouter (it returns a 400 and asks for segments), so it can't drive frame-precise cuts.
- **Grok STT 2.0 heard the fewest words** (615) and has no diarization.

### How much they agree

`bun agreement.ts <reference> <others...>` gives word-level disagreement between transcripts. Against `assemblyai-stt-3-7`: 3-5-pro 34.6%, 3-pro 36.4%, 3-6-pro 40.4%, Gemini Helium 44.1%, universal-2 46.1%, nova-3 47.9%. **The models disagree on a third to half of the words**: this is noisy street audio with two people talking over each other. These numbers rank agreement, not accuracy. An accuracy ranking needs a hand-corrected reference for at least part of the clip.

### Public ranking (clean speech)

On the [Artificial Analysis speech-to-text board](https://artificialanalysis.ai/speech-to-text) (read 2026-12-19, AA-WER v2.2), AssemblyAI-STT-3.7 is 11th at 2.44% WER. The top four: Alibaba Fun-Realtime-ASR-preview 1.67%, ElevenLabs Scribe v3 1.87%, Microsoft MAI-Transcribe-2.5 1.88%, Mistral Voxtral Small Transcribe 3 1.93%. Deepgram Nova-3 is at 5.10%. Those are clean benchmark sets, and not all of those models return word timestamps and diarization, which cutting needs. They are not tested on this clip.

---

## June 2026 scorecard (all 14 models attempted)

| Provider | Model | Speakers | Word ts | Seg ts | Quality | $/hr audio | Wall (7.5min) | Cutting-ready |
|---|---|:---:|:---:|:---:|---|--:|--:|:---:|
| **AssemblyAI** | **universal-3-5-pro** (deprecated 2026-11-17) | **2 ✅** | **✅** | **✅** | **Excellent** | **$0.21** | **42s** | **✅ June winner** |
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
- **Cleanest diarization.** Correctly splits Speaker A (interviewer) from Speaker B (interviewee) with natural turn boundaries. Exactly the turn structure needed to propose cuts.
- **Fastest in the "good" tier** — 42s for a 7.5-min file (`universal-3-pro` / `universal-3-5-pro` are ~2.4× faster than the old `universal`).
- **Cheapest of the diarizing options** at $0.21/hr — all 5 interviews cost **~$0.10 total**.
- `universal-3-pro` and `universal-3-5-pro` were near-identical in quality; **going with `universal-3-5-pro`** as the "best" tier.

### 2. Deepgram nova-3 diarization is broken on this audio
Consistently collapsed everything to **one speaker** (`S0`) across two separate runs, and had transcription errors ("agitic" for "adjective"). The 48 kHz stereo source may confuse its diarizer. Word timestamps are fine, but no diarization = not usable here.

### 3. Gemini 3.5 Flash hallucinates timestamps — and even dialogue
Gemini (via OpenRouter chat completions with audio attachment) produces *beautiful-looking* speaker-tagged JSON, but it's an LLM guessing. It **invented dialogue that isn't in the audio** (whole lines no other model heard). Timestamps are round-numbered guesses (5.0, 15.0, 24.0…). **Great as a content/topic-understanding layer on top of a real transcript, useless as the timestamp source for cutting.**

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
| AssemblyAI assemblyai-stt-3-7 (+ speaker labels) | $0.23 | **~$0.11** |
| Gemini 3.5 Flash (content layer) | $0.29 | ~$0.14 |
| whisper-diarization (Replicate) | $0.70 | ~$0.34 |

At these volumes cost is irrelevant — pick on quality. AssemblyAI wins on both.

---

## Recommendation

1. **Transcribe all 5 interviews with AssemblyAI `assemblyai-stt-3-7`** (`speech_models: ["assemblyai-stt-3-7"]`, `speaker_labels: true`).
2. Optionally run **Gemini Helium** as a second pass for *topic/theme understanding only* — never trust its timestamps.
3. Build the cut-proposal layer on top of the normalized AssemblyAI JSON (Speaker A = interviewer, Speaker B = interviewee).

---

## Reproducing this experiment

```bash
cp .env.example .env        # fill in keys
bun run-all.sh audio.wav    # batch 1: deepgram, assemblyai, whisper-diarization, whisperx, gpt-4o, parakeet
bun run-batch2.sh audio.wav # batch 2: deepgram variants, assemblyai pro tiers, OR STT models, gemini
bun compare.ts [whisperx-baseline.json]   # regenerate COMPARISON.md
```

Per-provider raw API responses are saved in `out/<provider>.raw.json`; normalized outputs in `out/<provider>.json`. See `AGENTS.md` for full API details.
