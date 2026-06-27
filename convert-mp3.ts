#!/usr/bin/env bun
// Convert WAV → MP3 192kbps via ffmpeg.
// Requires ffmpeg on PATH: `brew install ffmpeg`
// Usage: bun convert-mp3.ts <input.wav> [output.mp3]
// Also exports convertToMp3(wavPath) → Uint8Array for use in other scripts.

function ensureFfmpeg() {
  const r = Bun.spawnSync(["ffmpeg", "-version"]);
  if (r.exitCode !== 0) {
    console.error("ffmpeg not found. Install it: brew install ffmpeg");
    process.exit(1);
  }
}

export async function convertToMp3(wavPath: string): Promise<Uint8Array> {
  ensureFfmpeg();
  const tmp = `/tmp/conv_${Date.now()}.mp3`;
  // -ac 1: mono, -b:a 192k: 192kbps, -y: overwrite
  const p = Bun.spawnSync(["ffmpeg", "-y", "-i", wavPath, "-ac", "1", "-b:a", "192k", tmp]);
  if (p.exitCode !== 0) throw new Error(`ffmpeg failed: ${p.stderr}`);
  const mp3 = new Uint8Array(await Bun.file(tmp).arrayBuffer());
  Bun.spawnSync(["rm", tmp]);
  return mp3;
}

if (import.meta.main) {
  const [wavPath, outPath] = process.argv.slice(2);
  if (!wavPath) { console.error("usage: bun convert-mp3.ts <input.wav> [output.mp3]"); process.exit(1); }
  const mp3 = await convertToMp3(wavPath);
  const dest = outPath ?? wavPath.replace(/\.wav$/i, ".mp3");
  await Bun.write(dest, mp3);
  console.log(`${dest} (${(mp3.length / 1024 / 1024).toFixed(1)}MB)`);
}
