// main.ts — hand-in for Tide & Tail: Harbour Clash.
// Copies game/ and screenshots/ into the output directory and writes dossier.json
// with buildDossier from vendor/makefun-game.ts. Never deletes the output dir.
import { cpSync, mkdirSync, chmodSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

function chmodTree(dir: string): void {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) chmodTree(p);
    else chmodSync(p, 0o644);
  }
}
chmodTree(join(outDir, 'game'));
chmodTree(join(outDir, 'screenshots'));
chmodSync(join(outDir, 'dossier.json'), 0o644);
console.log(`handed in Tide & Tail: Harbour Clash to ${outDir}`);
