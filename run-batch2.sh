#!/bin/bash
# Batch 2: new providers — run in parallel, then compare everything.
# Skips providers that already have a valid output file.

set -e
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
AUDIO="$SCRIPT_DIR/../backup wav/DJI_20260314144745_0003_D.WAV"
WHISPERX_BASELINE="$SCRIPT_DIR/../DJI_20260314144745_0003_D.transcription.json"

cd "$SCRIPT_DIR"
mkdir -p out

# New providers in batch 2
providers=(deepgram-nova3 deepgram-flux assemblyai-35pro assemblyai-3pro chirp3 voxtral mai gemini)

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
