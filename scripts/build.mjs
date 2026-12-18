// Copies the public site files into dist/ for Cloudflare Pages.
// Only these are published, so repo files (package.json, wrangler.toml,
// DEPLOY.md, README.md, CNAME, scripts/, functions/) never become public URLs.
// The site itself has no build step; GitHub Pages serves the repo root as-is.
import { cpSync, readdirSync, rmSync, statSync } from 'node:fs';

const OUT = 'dist';
const ROOT_FILE = /\.(html|css|js|svg)$/;
const EXTRA = ['_headers', '_routes.json'];
// updates/: latest.json + installer for the app's updater (npm run release in the app repo).
const DIRS = ['fonts', 'img', 'updates'];

rmSync(OUT, { recursive: true, force: true });
const files = readdirSync('.').filter(
  (f) => statSync(f).isFile() && (ROOT_FILE.test(f) || EXTRA.includes(f)),
);
for (const f of files) cpSync(f, `${OUT}/${f}`);
for (const d of DIRS) cpSync(d, `${OUT}/${d}`, { recursive: true });
console.log(`dist/: ${files.join(', ')}, ${DIRS.map((d) => d + '/').join(', ')}`);
