#!/bin/bash
# Run all 6 providers in parallel against _0003_D (longest, two British girls ~7:26).
# Then compare. Run from the experiment/ dir or the parent folder — both work.

set -e
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
AUDIO="$SCRIPT_DIR/../backup wav/DJI_20260314144745_0003_D.WAV"
WHISPERX_BASELINE="$SCRIPT_DIR/../DJI_20260314144745_0003_D.transcription.json"

cd "$SCRIPT_DIR"
mkdir -p out

echo "🎙  Running 6 providers in parallel on $(basename "$AUDIO") ($(du -h "$AUDIO" | cut -f1))…"
echo "Logs → out/<provider>.log"
echo ""

providers=(deepgram assemblyai whisper-diarization whisperx gpt-4o parakeet)
pids=()

for p in "${providers[@]}"; do
  echo "  → starting $p"
  bun transcribe.ts "$p" "$AUDIO" >"out/$p.log" 2>&1 &
  pids+=($!)
done

echo ""
echo "Waiting for all to finish…"
failed=0
for i in "${!providers[@]}"; do
  p="${providers[$i]}"
  pid="${pids[$i]}"
  if wait "$pid"; then
    echo "  ✓ $p done"
  else
    echo "  ✗ $p FAILED — see out/$p.log"
    failed=$((failed + 1))
  fi
done

echo ""
if [ $failed -gt 0 ]; then
  echo "$failed provider(s) failed. Comparing what succeeded…"
fi

bun compare.ts "$WHISPERX_BASELINE"
