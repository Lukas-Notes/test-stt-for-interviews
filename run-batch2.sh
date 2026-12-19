#!/bin/bash
# Batch 2 (December 2026): current AssemblyAI models, Deepgram via OpenRouter, Gemini Helium — run in parallel, then compare everything.
# Skips providers that already have a valid output file.

set -e
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
AUDIO="$(cd "$(dirname "${1:?usage: $0 <audio> [whisperx-baseline.json]}")" && pwd)/$(basename "$1")"
WHISPERX_BASELINE="${2:-}"

cd "$SCRIPT_DIR"
mkdir -p out

# New providers in batch 2
providers=(assemblyai-37 assemblyai-35pro assemblyai:universal-3-pro assemblyai:universal-2 or-aai-36pro or-nova3 gemini-helium ord:elevenlabs/scribe-v2 ord:microsoft/mai-transcribe-2.5 ors:mistralai/voxtral-small-transcribe-3-0 ors:mistralai/voxtral-mini-transcribe-3-0 or:x-ai/grok-stt-2.0)

echo "🎙  Batch 2 — ${#providers[@]} providers in parallel on $(basename "$AUDIO")"
echo "OR STT models (chirp3, voxtral, mai) return text-only — no timestamps."
echo ""

pids=()
for p in "${providers[@]}"; do
  if [ -f "out/$p.json" ]; then
    echo "  ↷ $p already exists, skipping"
    continue
  fi
  echo "  → starting $p"
  mkdir -p "$(dirname "out/$p.log")"
  bun transcribe.ts "$p" "$AUDIO" >"out/$p.log" 2>&1 &
  pids+=($!)
done

echo ""
echo "Waiting…"
failed=0
for pid in "${pids[@]}"; do
  if ! wait "$pid"; then
    failed=$((failed + 1))
  fi
done

# Report per-provider
for p in "${providers[@]}"; do
  if [ -f "out/$p.json" ]; then
    echo "  ✓ $p"
  elif [ -f "out/$p.log" ]; then
    echo "  ✗ $p FAILED:"
    tail -3 "out/$p.log" | sed 's/^/     /'
  fi
done

echo ""
echo "Comparing all results…"
bun compare.ts "$WHISPERX_BASELINE"
