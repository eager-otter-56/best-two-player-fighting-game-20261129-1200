// TIDE & TAIL: HARBOUR CLASH — hand-in program (Node 22, stdlib only).
// Copies game/ and screenshots/ beside this file into the output dir and
// writes dossier.json with the vendored make.fun library.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: at most 4 screenshots, each at most 256 KiB;
// game/ at most 993 files / 48 MiB; dossier text at most 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    // Name every file that is itself over a cap, so the fix is obvious.
    const shotsDir = join(out, 'screenshots');
    if (existsSync(shotsDir)) {
      for (const name of readdirSync(shotsDir).sort()) {
        const bytes = statSync(join(shotsDir, name)).size;
        if (bytes > 262144) console.error(`  screenshots/${name} is ${bytes} bytes (max 262144)`);
      }
    }
    process.exitCode = 1;
  } else {
    throw err;
  }
}
