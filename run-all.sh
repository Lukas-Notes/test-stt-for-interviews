#!/bin/bash
# Run all 6 providers in parallel against one audio file. Usage: bun run-all.sh <audio> [whisperx-baseline.json]
# Then compare. Run from the experiment/ dir or the parent folder — both work.

set -e
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
AUDIO="$(cd "$(dirname "${1:?usage: $0 <audio> [whisperx-baseline.json]}")" && pwd)/$(basename "$1")"
WHISPERX_BASELINE="${2:-}"

cd "$SCRIPT_DIR"
mkdir -p out

echo "🎙  Running 6 providers in parallel on $(basename "$AUDIO") ($(du -h "$AUDIO" | cut -f1))…"
echo "Logs → out/<provider>.log"
echo ""

providers=(deepgram-nova3 assemblyai whisper-diarization whisperx gpt-4o parakeet)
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
