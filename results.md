# Transcription Model Experiment - Full Results

**Date:** June 2026, refreshed December 2026
**Goal:** Find the best transcription provider for AI-assisted interview cutting. Needs accurate words, accurate **word-level timestamps** (for frame-precise cuts), and **diarization** (speaker labels: who said what, interviewer vs. interviewee).
**Test audio:** the longest of five street interviews (7:28, one interviewer and two interviewees, 48 kHz stereo, 82 MB). The audio is not published, to protect the interviewees' privacy. Picked because the longest, most conversational clip stresses diarization and timestamp drift the hardest.

---

## Short version

**Pick: ElevenLabs Scribe v2** via OpenRouter ($0.22/hr, zero-data-retention endpoint available). It returns word timestamps, speaker labels, and sound tags like `[laughs]`. On a hand-checked minute of the real mic track, four fresh runs scored 7.8-9.4% word error rate (WER) and missed 4 to 9 of 245 spoken words.

- **Budget option:** Microsoft MAI-Transcribe 2.5 via OpenRouter ($0.10/hr, zero-data-retention endpoint available). Missed 28 of 245 hand-checked words (16.3% WER).
- **Fallback:** AssemblyAI `assemblyai-stt-3-7` ($0.23/hr). Missed 46 of 245 hand-checked words (23.7% WER). Still used for everything outside video editing.
- **Limits:** The hand check covers one minute of one interview. Reference B was typed over one Scribe run. That run scores 2.9%, which is too flattering to quote, and the reference still leans Scribe's way. Scribe varies between runs, and the other models were run once each. Speaker labels were not hand-checked.

## Timeline

- **2026-06-27 (June 2026):** Tested 14 speech-to-text models on the 7:28 interview (48 kHz stereo WAV). Picked AssemblyAI `universal-3-5-pro`.
- **2026-12-19 (December 2026 refresh, day 1):** Re-ran the AssemblyAI lineup (`assemblyai-stt-3-7` replaced deprecated `universal-3-5-pro`), checked Deepgram `nova-3` and Gemini Helium via OpenRouter, and tested the top public-ranking models via OpenRouter. These runs used a 44.1 kHz mono WAV (AssemblyAI direct) or 192 kbps MP3 (OpenRouter) from the camera's noisy backup track.
- **2026-12-20 (December 2026 refresh, day 2):** Built `reference.ts` to hand-check one minute, discovered the real clip-on wireless mic track, scored models against both a key-words reference and a full verbatim reference, ran a four-model vote on two more interviews, and streamed the test minute to `scribe-v3-live`. ElevenLabs Scribe v2 became the pick.

---

## December 2026 refresh

Re-run on 2026-12-19 on the same clip, as a 44.1 kHz mono WAV (AssemblyAI direct) or a 192 kbps MP3 made from it (OpenRouter). June used the original 48 kHz stereo file.

The first five subsections below ran on the camera's noisy backup audio track. A hand-checked test on the real mic track on 2026-12-20 changed the pick: see [Hand-checked reference on the real mic track](#hand-checked-reference-on-the-real-mic-track).

### AssemblyAI models, head to head

AssemblyAI `assemblyai-stt-3-7` is the fastest current AssemblyAI model and replaces the deprecated June winner.

| Model | Status (Dec 2026) | Words | Interviewee words¹ | Word ts | Wall | $/hr |
|---|---|--:|--:|:--:|--:|--:|
| **`assemblyai-stt-3-7`** | **current flagship** | **1,025** | **352** | ✅ | **10.7s** | **$0.23** |
| `universal-3-pro` | deprecated 2026-11-17, still runs | 1,096 | 420 | ✅ | 13.1s | $0.21 + diarization |
| `universal-3-5-pro` | deprecated 2026-11-17, still runs | 914 | 357 | ✅ | 14.2s | $0.21 + diarization |
| `universal-3-6-pro` (via OpenRouter) | streaming/Sync model, not accepted by AssemblyAI's async API | 1,073 | no diarization | ✅ | 7.4s | ~$0.30 |
| `universal-2` | current, budget | 646 | 125 | ✅ | 13.4s | $0.17 |

¹ Words on any speaker label other than the interviewer's. The mic sits on the interviewer, so interviewee speech is the hard part.

- **3-7 is the AssemblyAI pick.** It is the current model, the fastest of the diarizing ones, and AssemblyAI reports better diarization and word timing than 3-5-pro (cpWER 24.0% vs 29.3%, median word-start error 39 ms vs 57 ms, on their own sets).
- **Deprecated 3-pro still picks up the most interviewee words** here (420 vs 352). Without a hand-checked reference, that could be better recall or more guessing.
- **`universal-2` misses most of the interviewees** (125 words). Do not use it for street audio.
- `best` now routes to 3-7 and `universal` to universal-2. `slam-1`, `nano` and `universal-3-6-pro` are rejected by the async API.
- All AssemblyAI models still put both interviewees on one label, plus a few ghost labels of a handful of words.

### Other vendors

Deepgram now diarizes through OpenRouter but hears the fewest words, while Gemini Helium still lacks word timestamps.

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

Running the public leaderboard models through OpenRouter showed a large word-count gap against AssemblyAI. All ran through OpenRouter so one key covered them (no sign-up per vendor). Alibaba Fun-ASR (#1 on Artificial Analysis) and ElevenLabs Scribe v3 (#2) are not on OpenRouter; Scribe v2 (#8) stands in.

| Model (AA rank) | Words | Speakers (words per label) | Word ts | Wall | $/hr (actual) |
|---|--:|---|:--:|--:|--:|
| ElevenLabs Scribe v2 (#8) | 1,339 | 744 / 508 / 67 / 18 / 2 | ✅ | 19.3s | $0.22 |
| Microsoft MAI-Transcribe 2.5 (#3) | 1,375 | 700 / 543 / 74 / 31 / 27 | ✅ | 10s | $0.10 |
| Mistral Voxtral Small Transcribe 3 (#4) | 1,388 | no diarization | ❌ segments only | 21.2s | $0.24 |
| Mistral Voxtral Mini Transcribe 3 (#7) | 1,354 | no diarization | ❌ segments only | 18.8s | $0.21 |
| xAI Grok STT 2.0 (#10) | 615 | no diarization | ✅ | 8s | $0.10 |

- **The leaderboard models hear 30-35% more words than AssemblyAI 3-7** (1,340-1,390 vs 1,025), close to the 1,310-1,330 that Whisper-based models produced in June. Either AssemblyAI drops quiet interviewee speech, or these models add words. Scribe v2 puts about 590 words on interviewee labels vs AssemblyAI's 352.
- **Scribe v2 and MAI-Transcribe 2.5 are the only ones that give word timestamps and speaker labels** besides AssemblyAI and Deepgram, so they are the real challengers for cutting. Which label is the interviewer was not checked by ear.
- **The models fall into two camps.** The leaderboard models (Scribe, MAI, Voxtral) agree with each other more (42-51% disagreement) than with AssemblyAI (45-65%). AssemblyAI, Gemini Helium and Deepgram form the other camp. Only a hand-checked reference can say which camp is right.
- **Voxtral 3 gives no word timestamps** through OpenRouter (it returns a 400 and asks for segments), so it cannot drive frame-precise cuts.
- **Grok STT 2.0 heard the fewest words** (615) and has no diarization.

### How much they agree

On the noisy backup track, the models disagreed on a third to half of the words. `bun agreement.ts <reference> <others...>` gives word-level disagreement between transcripts. Against `assemblyai-stt-3-7`: 3-5-pro 34.6%, 3-pro 36.4%, 3-6-pro 40.4%, Gemini Helium 44.1%, universal-2 46.1%, nova-3 47.9%. This is noisy street audio with two people talking over each other. These numbers rank agreement, not accuracy. An accuracy ranking needs a hand-corrected reference for at least part of the clip.

### Public ranking (clean speech)

Public rankings measure clean benchmark sets, not noisy street audio. On the [Artificial Analysis speech-to-text board](https://artificialanalysis.ai/speech-to-text) (read 2026-12-19, AA-WER v2.2), AssemblyAI-STT-3.7 is 11th at 2.44% WER. The top four: Alibaba Fun-Realtime-ASR-preview 1.67%, ElevenLabs Scribe v3 1.87%, Microsoft MAI-Transcribe-2.5 1.88%, Mistral Voxtral Small Transcribe 3 1.93%. Deepgram Nova-3 is at 5.10%. Not all of those models return word timestamps and diarization, which cutting needs. The ones absent from OpenRouter were not tested on this clip.

---

### Hand-checked reference on the real mic track

ElevenLabs Scribe v2 wins on the real mic track. It catches almost every word with usable timings.

Earlier tests in this refresh used the camera's backup audio track (heavy ambient noise). The video also has a wireless clip-on mic track aligned within 0.1 s, so the same timestamps apply. On it, word-level disagreement across the 7:28 clip dropped from 45-65% to 8-20% (AssemblyAI vs MAI 8.0%, Scribe vs MAI 13.9%, AssemblyAI vs Scribe 19.7%).

| Model | Backup track words | Mic track words |
| --- | ---: | ---: |
| AssemblyAI `assemblyai-stt-3-7` | 1,025 | 1,407 |
| ElevenLabs Scribe v2 | 1,339 | 1,650 |
| Microsoft MAI-Transcribe 2.5 | 1,375 | 1,469 |

The interviewer hand-checked the most disputed minute (3:10-4:10) twice. Scores are word error rate (WER, lower is better), ignoring sound tags like `[laughs]`. Reference A ("key words", 194 words) was typed quickly for the main conversation only. Reference B ("full verbatim", 245 words) corrected Scribe's text on good earphones.

| Model | Ref A WER | Ref B WER | Ref B missed / extra / changed |
| --- | ---: | ---: | ---: |
| ElevenLabs Scribe v2, four later runs | - | 7.8-9.4% | 4-9 / 6-13 / 5-8 |
| ElevenLabs Scribe v2, the run reference B was typed over | 34.5% | 2.9% | 1 / 3 / 3 |
| Microsoft MAI-Transcribe 2.5 | 18.0% | 16.3% | 28 / 2 / 10 |
| Gemini Carbon (LLM, no timestamps) | 39.2% | 22.0% | - |
| AssemblyAI `assemblyai-stt-3-7` | 13.9% | 23.7% | 46 / 1 / 11 |

- **Why the ranking flipped.** Against reference A, Scribe missed only 1 of 194 words. Almost all its errors were 54 extra words. A second listen showed they were really spoken: whole sentences from the quieter second interviewee and overlapping speech. AssemblyAI had zero words Scribe lacked.
- **Completeness matters for cutting.** A key-words reference rewards the model that writes the least. A missed sentence looks like silence, so a cut can land in the middle of speech.
- **Timings and sound tags.** Scribe's word start times match AssemblyAI's within about 0.05 s (median, 1,153 matched points across the clip), usable for cuts. It also emits sound tags like `[laughs]` (7 in this minute), helping choose cuts.
- **Limits.** Reference B started from Scribe's text, flattering its 2.9% WER. So 2.9% is the reference's own seed, not a fair score. Four later runs of the same mic track scored 9.0%, 7.8%, 9.4% and 8.6% against reference B (missed 4, 6, 9 and 8 words) and returned 3 or 4 speaker labels. That is still ahead of MAI (16.3%) and AssemblyAI (23.7%), which were run once each. The fair signal is what other models miss. This is one minute of one interview. Speaker labels were not hand-checked (in this minute Scribe put 32 words on the third speaker, AssemblyAI 17).
- **Speaker labels, checked by a listening model only.** Gemini 4 Neon listened to the whole mic track next to a fresh Scribe transcript. It flagged 5 of 361 speaker turns as given to the wrong label and 1 of 33 `[laughs]` tags as not a laugh. That is a second model's opinion, not a hand check: of its 3 word corrections inside the hand-checked minute, 2 matched the reference and 1 did not.
- **Scribe v3.** Released 2026-11-10. ElevenLabs claims 27% fewer word errors than v2. On 2026-12-20 OpenRouter only had the realtime `scribe-v3-live`, not the batch model, and fal and Replicate did not list it, so batch v3 is untested here. **Update 2026-12-22:** batch `elevenlabs/scribe-v3` (`elevenlabs/scribe-v3-20261110`, ZDR, diarization, word timestamps, sound tags) arrived on OpenRouter and was benchmarked below on the 60s reference clip; **kept v2** as the production pick.
- **Scribe v3 Live does not replace batch v2.** A recorded file can be streamed to it over a WebSocket (`bun live.ts <audio>`). On the hand-checked minute it wrote 230 words and scored 14.3% WER against reference B: better than MAI (16.3%) and AssemblyAI (23.7%), behind batch v2 (7.8-9.4% on fresh runs). It gave word timestamps but no speaker labels and no sound tags, and cutting needs speaker labels. Two runs at real-time pace gave the same score.
- **Zero data retention.** Scribe v2 and MAI-Transcribe 2.5 both have zero-data-retention endpoints on OpenRouter. `ZDR=1 bun transcribe.ts ...` only routes to those and fails if the model has none (checked: Scribe v2 and MAI-Transcribe 2.5 run, Grok STT 2.0 is refused).
- **Reproduce.** `bun reference.ts <audio> [start]` serves a local page with audio and transcripts side by side and saves the typed reference. `bun reference.ts score` scores every model against it. `bun ai-reference.ts <clip> <model>` asks an audio-capable LLM for a listening transcript.

### Batch Scribe v3 ZDR benchmark (2026-12-22)

Batch `elevenlabs/scribe-v3` (`elevenlabs/scribe-v3-20261110`) appeared on OpenRouter with ZDR (`provider={"zdr":true}`), diarization, word timestamps, and inline `[laughs]` sound tags in the same raw schema as v2 (`text`, `usage`, `task`, `language`, `language_confidence`, `duration`, `segments`, `words`), priced at `$0.20/hr` (`$0.00333` for 60s vs `$0.00367` / `$0.22/hr` for v2).

Because `LV-Archive-HDD` was not mounted on 2026-12-22, the test ran on the exact 60.0s mic reference clip `out/mic/reference-clip-190.wav` (3 fresh `ZDR=1` v3 runs plus 2 fresh `ZDR=1` v2 control runs on the identical 60s clip, saved under `out/mic/fresh-runs/clip190-*`), scored against Reference B (`out/mic/reference.json`, 245 words):

| Run (60s `reference-clip-190.wav`, `ZDR=1`) | WER | Missed | Extra | Changed | Words | Spk | Tags | Wall | $/hr |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `scribe-v3` run 1 | 17.6% | 15 | 14 | 14 | 244 | 3 | 5 | 3.7s | $0.20 |
| `scribe-v3` run 2 | 15.9% | 17 | 9 | 13 | 237 | 3 | 7 | 3.7s | $0.20 |
| `scribe-v3` run 3 | 15.5% | 16 | 8 | 14 | 237 | 3 | 5 | 2.6s | $0.20 |
| `scribe-v2` control run 1 | 13.5% | 7 | 14 | 12 | 252 | 3 | 6 | 3.2s | $0.22 |
| `scribe-v2` control run 2 | 13.9% | 6 | 16 | 12 | 255 | 3 | 7 | 3.4s | $0.22 |

Full-clip Dec 20 baselines on the same `190-250s` window (for context; cropping to 60s raises boundary errors on both models): `v2` 4 fresh full runs `7.8-9.4%` (`4-9` missed), `v3-live` `14.3%` (no speakers/tags), `MAI 2.5` `16.3%` (`28` missed), `AssemblyAI 3-7` `23.7%` (`46` missed).

**Decision: keep `elevenlabs/scribe-v2`.** On the exact same 60s noisy mic clip, v2 beat v3 on mean WER (`13.7%` vs `16.3%`) and missed less than half as many words (`6-7` vs `15-17`; v3 dropped several real phrases). Caveat: Reference B was originally typed over a v2 run, so re-test v3 once on the full 7:28 mic track next time `LV-Archive-HDD` is mounted.

### Model vote on two more interviews

The pattern holds on all three interviews. Four models transcribed each mic track, with no hand-made reference. `consensus.ts` then counts words / missed / solo per model, with fillers like "uh" removed. Missed = words another model heard and a third confirmed, that this model lacks. Solo = words no other model heard.

| Model | Interview 1 (3:41) | Interview 3 (7:28) | Interview 5 (5:59) |
| --- | ---: | ---: | ---: |
| AssemblyAI `assemblyai-stt-3-7` | 604 / 36 / 11 | 1,394 / 74 / 15 | 1,049 / 39 / 3 |
| ElevenLabs Scribe v2 | 646 / 13 / 30 | 1,566 / 41 / 151 | 1,119 / 13 / 47 |
| Microsoft MAI-Transcribe 2.5 | 624 / 14 / 10 | 1,445 / 26 / 18 | 1,085 / 9 / 8 |
| Mistral Voxtral Small Transcribe 3 | 585 / 52 / 11 | 1,372 / 114 / 30 | 1,011 / 84 / 9 |

- **AssemblyAI trails Scribe.** On interviews 1 and 5 it misses about three times as many confirmed words (36 vs 13, 39 vs 13). On interview 3 it is 74 vs 41.
- **MAI keeps up with Scribe.** MAI-Transcribe 2.5 misses as few confirmed words as Scribe at $0.10/hr against $0.22/hr.
- **Scribe leads on solo words.** A vote cannot verify them. In interview 3's hand-checked minute, all but 3 were real speech.
- **Votes measure agreement, not truth.** Spelling differences ("gonna" vs "going to") count as misses. Small gaps are noise.

### Recommendation

1. **Transcribe the interviews with ElevenLabs Scribe v2** on the mic track, not the camera backup (`bun transcribe.ts ord:elevenlabs/scribe-v2 <audio>`, via OpenRouter with `diarize: true`, and `ZDR=1` for zero data retention). Microsoft MAI-Transcribe 2.5 ($0.10/hr) is the budget option. AssemblyAI `assemblyai-stt-3-7` ($0.23/hr) is the fallback and stays the default outside video editing.
2. Optionally run **Gemini Helium** as a second pass for topic or theme understanding only - never trust its timestamps.
3. Build the cut-proposal layer on top of the normalized JSON. Check by ear which speaker label is the interviewer: Scribe's labels were not hand-checked.

---

## June 2026 (kept as written)

Out of date as of December 2026: the June winner (AssemblyAI `universal-3-5-pro` is deprecated and ElevenLabs Scribe v2 won on the real mic track), and "OpenRouter's STT endpoint is text-only" (OpenRouter now returns word timestamps and diarization for supported models with `response_format: "verbose_json"`).

### June 2026 scorecard (all 14 models attempted)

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

### June key findings

#### 1. AssemblyAI is the clear winner
- **Cleanest diarization.** Correctly splits Speaker A (interviewer) from Speaker B (interviewee) with natural turn boundaries. Exactly the turn structure needed to propose cuts.
- **Fastest in the "good" tier** — 42s for a 7.5-min file (`universal-3-pro` / `universal-3-5-pro` are ~2.4× faster than the old `universal`).
- **Cheapest of the diarizing options** at $0.21/hr — all 5 interviews cost **~$0.10 total**.
- `universal-3-pro` and `universal-3-5-pro` were near-identical in quality; **going with `universal-3-5-pro`** as the "best" tier.

#### 2. Deepgram nova-3 diarization is broken on this audio
Consistently collapsed everything to **one speaker** (`S0`) across two separate runs, and had transcription errors ("agitic" for "adjective"). The 48 kHz stereo source may confuse its diarizer. Word timestamps are fine, but no diarization = not usable here.

#### 3. Gemini 3.5 Flash hallucinates timestamps — and even dialogue
Gemini (via OpenRouter chat completions with audio attachment) produces *beautiful-looking* speaker-tagged JSON, but it's an LLM guessing. It **invented dialogue that isn't in the audio** (whole lines no other model heard). Timestamps are round-numbered guesses (5.0, 15.0, 24.0…). **Great as a content/topic-understanding layer on top of a real transcript, useless as the timestamp source for cutting.**

#### 4. OpenRouter's STT endpoint is text-only
`/api/v1/audio/transcriptions` returns `{ text, usage }` — **no timestamps, no diarization**, regardless of model. So Voxtral, MAI, and Chirp-3 can only ever be accuracy spot-checks, never cutting sources. Of these, Voxtral had the fewest hallucinations and was cheapest ($0.18/hr).

#### 5. Replicate community models work but cost 3–4× more
`thomasmol/whisper-diarization` is a solid fallback (real diarization + word ts) but more hallucination-prone than AssemblyAI and pricier ($0.70/hr vs $0.21). `victor-upmeet/whisperx` emits giant 20-second segments with no word-level timestamps in this config and the worst hallucinations.

#### 6. Dead ends, documented so we don't retry them
- **Deepgram Flux** is a real-time conversational model — WebSocket (`wss://`) only. Returns HTTP 405 on the REST `/v2/listen` POST. Not for batch file transcription.
- **Parakeet** wants 16 kHz mono; chokes on our 48 kHz stereo WAV with a torchaudio error. Would need ffmpeg resampling first (`ffmpeg -i in.wav -ac 1 -ar 16000 out.wav`).
- **GPT-4o-transcribe** on Replicate streams plain text tokens — no timestamp option exists in its schema.

### Cost to transcribe the whole project

**Total audio across all 5 interviews: 1,718s ≈ 28.6 min ≈ 0.48 hr.**

| Option | $/hr | All 5 interviews |
|---|--:|--:|
| AssemblyAI assemblyai-stt-3-7 (+ speaker labels) | $0.23 | **~$0.11** |
| Gemini 3.5 Flash (content layer) | $0.29 | ~$0.14 |
| whisper-diarization (Replicate) | $0.70 | ~$0.34 |

At these volumes cost is irrelevant — pick on quality. AssemblyAI wins on both.

---

## Reproducing this experiment

```bash
cp .env.example .env        # fill in keys
bun run-all.sh audio.wav    # batch 1: deepgram, assemblyai, whisper-diarization, whisperx, gpt-4o, parakeet
bun run-batch2.sh audio.wav # batch 2: deepgram variants, assemblyai pro tiers, OR STT models, gemini
bun compare.ts [whisperx-baseline.json]   # regenerate COMPARISON.md
```

Per-provider raw API responses are saved in `out/<provider>.raw.json`; normalized outputs in `out/<provider>.json`. See `AGENTS.md` for full API details.
