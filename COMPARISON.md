# Transcription comparison

Audio: one 7:28 street interview (interviewer + two interviewees). Rows up to `mai` are from June 2026; the rows marked (Dec) are the December 2026 refresh.

The December rows used the camera's noisy backup audio track, not the mic track. `Words` counts whitespace-separated tokens in the text (MAI-Transcribe 2.5 returns 1,375 word entries for these 1,242 tokens). `Cutting?` only says whether timestamps came back. The verdicts are in [results.md](results.md).

Transcript samples are not published, to protect the interviewees' privacy.

## Scorecard

| Provider | Model | Words | Speakers | Word ts | Seg ts | Cutting? | Segs | Wall |
|---|---|--:|--:|:--:|:--:|:--:|--:|--:|
| whisperx (existing) | whisperx | 1326 | — | ✅ | ✅ | ✅ | 192 | — |
| assemblyai-3pro | universal-3-pro | 1189 | 2 | ✅ | ✅ | ✅ | 72 | 42s |
| deepgram | nova-3 | 235 | 1 | ✅ | ✅ | ✅ | 23 | 87.5s |
| assemblyai-35pro | universal-3-5-pro | 1187 | 2 | ✅ | ✅ | ✅ | 86 | 41.6s |
| voxtral | mistralai/voxtral-mini-transcribe | 575 | — | ❌ | ❌ | ❌ text only | 1 | 34.9s |
| whisper-diarization | thomasmol/whisper-diarization | 1312 | 2 | ✅ | ✅ | ✅ | 235 | 73.5s |
| gpt-4o | openai/gpt-4o-transcribe | 1083 | — | ❌ | ❌ | ❌ text only | 1 | 147s |
| assemblyai | universal | 1190 | 2 | ✅ | ✅ | ✅ | 76 | 99.9s |
| whisperx | victor-upmeet/whisperx | 968 | 2 | ❌ | ✅ | ✅ | 22 | 69.7s |
| gemini | google/gemini-3.5-flash | 1190 | 2 | ❌ | ✅ | ✅ | 117 | 68.4s |
| deepgram-nova3 | nova-3 | 235 | 1 | ✅ | ✅ | ✅ | 23 | 49.3s |
| mai | microsoft/mai-transcribe-1.5 | 654 | — | ❌ | ❌ | ❌ text only | 1 | 43.9s |
| assemblyai-37 (Dec) | assemblyai-stt-3-7 | 1025 | 5 (interviewer + both interviewees on one label; 3 ghost labels, 29 words) | ✅ | ✅ | ✅ | 73 | 10.7s |
| assemblyai-35pro (Dec) | universal-3-5-pro | 914 | 4 (same pattern; 2 ghost labels) | ✅ | ✅ | ✅ | 69 | 14.2s |
| assemblyai:universal-3-pro (Dec) | universal-3-pro | 1096 | 5 (same pattern; 3 ghost labels) | ✅ | ✅ | ✅ | 67 | 13.1s |
| assemblyai:universal-2 (Dec) | universal-2 | 646 | 4 | ✅ | ✅ | ✅ | 38 | 13.4s |
| or-aai-36pro (Dec) | assemblyai/universal-3-6-pro (OpenRouter) | 1073 | — | ✅ | ❌ | ✅ | 1 | 7.4s |
| or-nova3 (Dec) | deepgram/nova-3 (OpenRouter) | 725 | 3 | ✅ | ✅ | ✅ | 117 | 8.4s |
| gemini-helium (Dec) | google/gemini-helium (OpenRouter) | 1017 | 4 (interviewer + two interviewee labels; 1 ghost label, 3 words) | ❌ | ✅ | ⚠️ | 126 | 84.4s |
| helium-antigravity (Dec) | gemini-helium inside Antigravity agent | 1123 | 3 | ❌ | ✅ | ❌ | 128 | 108s |
| ord:elevenlabs/scribe-v2 (Dec) | elevenlabs/scribe-v2 (OpenRouter) | 1339 | 5 | ✅ | ❌ | ✅ | 1 | 19.3s |
| ord:microsoft/mai-transcribe-2.5 (Dec) | microsoft/mai-transcribe-2.5 (OpenRouter) | 1242 | 5 | ✅ | ✅ | ✅ | 138 | 10s |
| ors:mistralai/voxtral-small-transcribe-3-0 (Dec) | mistralai/voxtral-small-transcribe-3-0 (OpenRouter) | 1388 | — | ❌ | ✅ | ✅ | 273 | 21.2s |
| ors:mistralai/voxtral-mini-transcribe-3-0 (Dec) | mistralai/voxtral-mini-transcribe-3-0 (OpenRouter) | 1354 | — | ❌ | ✅ | ✅ | 254 | 18.8s |
| or:x-ai/grok-stt-2.0 (Dec) | x-ai/grok-stt-2.0 (OpenRouter) | 615 | — | ✅ | ❌ | ✅ | 1 | 8s |
