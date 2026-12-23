// Generates the seven V188 loops (src/audio-music-v188.js) as OGG, one at a time, then the manifest. Needs ffmpeg.
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AUDIO_MUSIC_SCORES_V188, renderMusicV188 } from '../src/audio-music-v188.js';
import { encodeWaveV132 } from './generate-audio-v132.mjs';
import { writeAudioManifestV77 } from './audio-scan-v77.mjs';

const root = process.cwd(), only = process.argv.slice(2), temporary = await mkdtemp(join(tmpdir(), 'atf-music-v188-'));
try {
  for (const { id } of AUDIO_MUSIC_SCORES_V188) {
    if (only.length && !only.includes(id)) continue;
    const wave = join(temporary, `${id}.wav`); await writeFile(wave, encodeWaveV132(renderMusicV188(id)));
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', wave, '-c:a', 'libvorbis', '-q:a', '4', '-map_metadata', '-1', '-metadata',
      'comment=Original Tantalus Frontier score; no external samples', '-serial_offset', '188', '-bitexact', join(root, 'assets/audio/music', `${id}.ogg`)]);
  }
  await writeAudioManifestV77(root); console.log('V188 music generated.');
} finally { await rm(temporary, { recursive: true, force: true }); }
