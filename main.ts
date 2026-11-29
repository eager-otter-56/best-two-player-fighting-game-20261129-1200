// main.ts — hand-in program for Tide & Tail: Harbour Clash.
// Copies game/ and screenshots/ from this repository to MAKEFUN_OUTPUT_DIR
// (or /output) and writes /output/dossier.json with buildDossier from
// vendor/makefun-game.ts. Standard library only; never removes the output
// directory itself (the grader mounts it and owns it).

import { cp, mkdir, writeFile, chmod } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

async function copyTree(src, dest) {
  await mkdir(dest, { recursive: true });
  await cp(src, dest, { recursive: true, force: true });
}

async function chmodTree(dir) {
  const { readdir, stat } = await import('node:fs/promises');
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) await chmodTree(p);
    else if (entry.isFile()) await chmod(p, 0o644);
  }
}

async function main() {
  // Copy the game and its screenshots into the output directory.
  await copyTree(join(repoRoot, 'game'), join(outDir, 'game'));
  await copyTree(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));

  // Build the dossier from the repository's own files.
  const dossier = await buildDossier(repoRoot, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
  });

  const dossierPath = join(outDir, 'dossier.json');
  if (typeof dossier === 'string') await writeFile(dossierPath, dossier, 'utf8');
  else await writeFile(dossierPath, dossier);

  // The output mount must stay readable: plain 0644 files throughout.
  await chmod(dossierPath, 0o644);
  await chmodTree(join(outDir, 'game'));
  await chmodTree(join(outDir, 'screenshots'));

  console.log('wrote ' + dossierPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
