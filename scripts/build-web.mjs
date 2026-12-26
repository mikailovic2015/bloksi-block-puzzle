import { cp, mkdir, rm } from 'node:fs/promises';

const output = new URL('../www/', import.meta.url);
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const entry of ['index.html', 'style.css', 'legal.css', 'privacy.html', 'eula.html', 'local.js', 'src']) {
  await cp(new URL(`../${entry}`, import.meta.url), new URL(`../www/${entry}`, import.meta.url), { recursive: true });
}
