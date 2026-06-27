# Transcription comparison

Audio: one 7:26 street interview (interviewer + two interviewees).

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
