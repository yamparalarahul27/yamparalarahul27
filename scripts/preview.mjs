// Writes preview.html: README.md as GitHub renders it (through GitHub's own
// markdown API, so its sanitiser is applied), on GitHub's page colours.
// Needs the `gh` CLI. Open the file through any static server.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const html = execFileSync('gh', ['api', 'markdown', '-F', 'text=@README.md', '-f', 'mode=gfm'], { cwd: root, encoding: 'utf8' });
fs.writeFileSync(
  path.join(root, 'preview.html'),
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Profile preview</title>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/github-markdown-css/5.8.1/github-markdown.min.css">
<style>
  body { margin: 0; background: #fff; }
  @media (prefers-color-scheme: dark) { body { background: #0d1117; } }
  .frame { box-sizing: border-box; max-width: 896px; margin: 24px auto; padding: 24px; border: 1px solid #d1d9e0; border-radius: 6px; }
  @media (prefers-color-scheme: dark) { .frame { border-color: #3d444d; } }
  @media (max-width: 600px) { .frame { margin: 0; padding: 16px; border: 0; } }
</style>
<div class="frame"><article class="markdown-body">${html}</article></div>
`,
);
console.log('preview.html written.');
