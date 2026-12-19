import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
pkg.openchamber.contributes.blocks[0].name = 'InlineHtml';
mkdirSync('dev-preview', { recursive: true });
for (const file of ['index.html', 'main.js']) copyFileSync(file, `dev-preview/${file}`);
writeFileSync('dev-preview/package.json', JSON.stringify({
  name: pkg.name, version: pkg.version, openchamber: pkg.openchamber
}, null, 2));
