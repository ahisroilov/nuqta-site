# Deploying the Motif site

Target: **Cloudflare Pages**, project `motiif`, custom domains `motiif.one` + `www.motiif.one`.

| Phase | State |
|---|---|
| 1. Audit | **done** (2026-12-17) |
| 2. Prepare the repo | **done** (2026-12-17), not committed or pushed yet |
| 3. First deploy (`*.pages.dev`, Git integration) | not started |
| 4. Domain | not started |
| 5. Cleanup | not started |

## Phase 1 - Audit (2026-12-17)

### What the site is

- Plain static HTML/CSS/JS. No framework, no `package.json`, no build step, no bundler config.
- Files served: `index.html`, `guide.html`, `changelog.html`, `privacy.html`, `style.css?v=10`, `app.js?v=7`,
  `icon.svg`, `fonts/` (Geist woff2 + licence), `img/` (`wallpaper.webp`, `medals/*.svg`).
- Repo-only files that are currently also served publicly: `CNAME`, `README.md` (and now this file).
- Internal links are relative (`guide.html`, `guide.html#keys`, ...). External links: Polar checkout
  `https://buy.polar.sh/polar_cl_n5zw…` (6 places, all absolute), Google/Polar policy pages, `mailto:`.
- No forms, no `fetch`, no analytics, no environment variables, no serverless code.

### Where it is hosted today (two places)

| Host | URL | How it gets there |
|---|---|---|
| GitHub Pages | `https://nuqta.zyrak.uz` (DNS: CNAME → `ahisroilov.github.io`, file `CNAME`) | every push to `main` of `ahisroilov/nuqta-site` |
| Netlify | `https://nuqtasite.netlify.app` (no custom domain) | not from this repo's config - no `netlify.toml` exists anywhere; files match `main` |

The installed Motif app's **Buy** button (Welcome screen, `src/windows/welcome/Welcome.svelte`) opens
`https://nuqta.zyrak.uz/#pricing`.

`motiif.one` today: registered, nameservers `dns1/dns2.ahost.uz`, `ns1/ns2.ahost.cloud`; they answer
SERVFAIL (no zone set up), so the domain serves nothing yet and there are no old Netlify records on it.

### Netlify-specific features in use → Cloudflare Pages

| Netlify feature | In use? | Cloudflare Pages |
|---|---|---|
| `netlify.toml` redirects/headers | no (file does not exist) | nothing to convert |
| `_redirects` / `_headers` | no | not needed for parity |
| Netlify Forms | no | - |
| Functions / Edge Functions | no | - |
| Environment variables | none in the repo (dashboard not checked) | - |
| Image CDN | no | - |
| Analytics | no | - |
| Pretty URLs (post-processing rewrites `guide.html` links to `/guide`) | yes (automatic) | Pages serves `/guide` natively and 308-redirects `/guide.html` → `/guide`; same URLs work |
| Injected HTML comment + `/.netlify/scripts/hud` script | yes (Netlify adds them) | disappear - nothing to port |
| Default 404 page for unknown paths | yes | **differs**: with no `404.html`, Pages treats the site as a SPA and serves the home page with status 200 for any unknown URL. Needs a decision (below) |
| `Cache-Control: public,max-age=0,must-revalidate` | yes | same default on Pages |
| HSTS `max-age=31536000; includeSubDomains; preload` | yes | not sent by default; set it in the zone (SSL/TLS → Edge Certificates → HSTS) or in `_headers` |

### Decisions (user, 2026-12-17)

1. **404 page**: add a small `404.html` in the site's style (real 404 status).
2. **`nuqta.zyrak.uz`**: attach it to the Pages project and 301 it to `motiif.one`; switch GitHub Pages
   off after Phase 4.
3. **Deploy method**: Cloudflare **Git integration** (auto-deploy on every push to `main`). `deploy:cf`
   stays as a manual fallback.

## Phase 2 - Prepare the repo (2026-12-17)

No existing file was changed. New files:

| File | Purpose |
|---|---|
| `404.html` | "Page not found" page in the site's style; absolute paths (`/style.css?v=10`) so it works at any depth; `noindex` |
| `scripts/build.mjs` | Copies the public files into `dist/`: root `*.html *.css *.js *.svg`, `_headers`, `_routes.json`, `fonts/`, `img/`. Repo files never become URLs |
| `package.json` | `build` = `node scripts/build.mjs`; `deploy:cf` = build + `npx wrangler pages deploy dist --project-name motiif`. No dependencies |
| `wrangler.toml` | `name = "motiif"`, `pages_build_output_dir = "dist"`, `compatibility_date = "2026-12-01"` |
| `_headers` | `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` on `/*` (same as Netlify) |
| `functions/_middleware.js` | 301 `nuqta.zyrak.uz` and `www.motiif.one` → `https://motiif.one` + same path and query (the browser keeps `#pricing`) |
| `_routes.json` | Runs the function only for page URLs; `/fonts/*`, `/img/*`, `/style.css`, `/app.js`, `/icon.svg` skip it (free plan: 100k function requests/day) |
| `.gitignore` | `dist/`, `node_modules/`, `.wrangler/` |

GitHub Pages is unaffected except that after the push it also serves the new files (its 404 page becomes
`404.html`, which is fine).

### Local test (`npx wrangler pages dev dist`, wrangler 4.175.0, Node 24.16)

- `npm run build`: OK, `dist/` = 9 root files + `fonts/` + `img/`.
- `/`, `/guide`, `/changelog`, CSS/JS/icon/font/wallpaper: 200. `/guide.html`, `/privacy.html`: 308 → `/guide`, `/privacy`.
- `/nope`, `/deep/nope`: 404 with the new page. `/package.json`, `/DEPLOY.md`, `/CNAME`, `/scripts/build.mjs`, `/functions/_middleware.js`: 404 (not published).
- Host `nuqta.zyrak.uz` and `www.motiif.one` + `/guide?x=1`: 301 → `https://motiif.one/guide?x=1`. Host `motiif.one`: 200.
- Headers: HSTS as above, `Cache-Control: public, max-age=0, must-revalidate`. Home page: no console errors.

## Phase 3 - First deploy (to do)

1. Commit the Phase 2 files and push `main` (Cloudflare builds from GitHub, so the files must be pushed).
2. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → authorize
   GitHub, pick `ahisroilov/nuqta-site`.
3. Settings: project name `motiif`, production branch `main`, framework preset **None**,
   build command `npm run build`, build output directory `dist`, root directory empty. No environment variables.
4. Save and deploy → site at `https://motiif.pages.dev`.
5. Check: every page, 404, redirects (`/guide.html`), console, Polar links.

### Domain note for Phase 4

Cloudflare Pages can attach an **apex** domain (`motiif.one`) only when the domain's nameservers are on
Cloudflare. Option (b) "keep registrar DNS + CNAME" works for `www.motiif.one` only.
