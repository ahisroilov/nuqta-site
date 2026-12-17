# Deploying the Motif site

Target: **Cloudflare Pages**, project `motiif`, custom domains `motiif.one` + `www.motiif.one`.

| Phase | State |
|---|---|
| 1. Audit | **done** (2026-12-17) |
| 2. Prepare the repo | **done** (2026-12-17), commit `adc2bc5` on `main` |
| 3. First deploy (`*.pages.dev`, Git integration) | **done** (2026-12-17), `https://motiif.pages.dev` |
| 4. Domain | **done** (2026-12-17): `motiif.one` + `www.motiif.one` on Cloudflare over HTTPS |
| 5. Cleanup | in progress (2026-12-17) |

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

## Phase 3 - First deploy (done 2026-12-17)

1. Commit the Phase 2 files and push `main` (Cloudflare builds from GitHub, so the files must be pushed).
2. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → authorize
   GitHub, pick `ahisroilov/nuqta-site`.
3. Settings: project name `motiif`, production branch `main`, framework preset **None**,
   build command `npm run build`, build output directory `dist`, root directory empty. No environment variables.
4. Save and deploy → site at `https://motiif.pages.dev`.
5. Check: every page, 404, redirects (`/guide.html`), console, Polar links.

**Pitfall (first attempt, 2026-12-17):** the dashboard's default **Create** flow makes a **Worker**, not a
Pages project. Its build ran `npm run build` fine, then a "deploy command" `npx wrangler deploy`, which
fails: `Missing entry-point to Worker script or to assets directory` (wrangler also warned that this is a
Pages project). Fix: delete that Worker and create the project through the **Pages** path
("Import an existing Git repository"); a Pages project has no deploy command field.

### Phase 3 results (2026-12-17, `https://motiif.pages.dev`)

- `/`, `/guide`, `/changelog`, `/privacy`: 200, HTML byte-identical to `main` (no injected scripts).
- CSS, JS, icon, fonts, wallpaper, medal SVGs: 200. `/guide.html`: 308 → `/guide`.
- `/nope`: 404 with `404.html`. `/package.json`, `/DEPLOY.md`, `/CNAME`: 404.
- Headers: HSTS present, `Cache-Control: public, max-age=0, must-revalidate`.
- Polar checkout: every page links to the same `https://buy.polar.sh/polar_cl_n5zw…` (3× home, 1× each other page).
- Browser: all four pages load with no console errors.

## Phase 4 - Domain (case a: nameservers on Cloudflare)

1. Cloudflare → **Add a domain** → `motiif.one` (Free plan). The DNS scan found **0 records** (the ahost
   zone was empty). Add **no** records by hand: the Pages project creates them in step 4.
   No MX needed (the site has no `@motiif.one` mail; contact is a Gmail address).
2. **Continue to activation** → Cloudflare shows two nameservers (`*.ns.cloudflare.com`).
3. At the registrar (ahost.uz) → domain `motiif.one` → Nameservers: replace `dns1.ahost.uz`,
   `dns2.ahost.uz`, `ns1.ahost.cloud`, `ns2.ahost.cloud` with the two Cloudflare ones. If DNSSEC is on at
   ahost, turn it off first. Wait for the zone to show **Active** (minutes to a few hours).
4. Pages project `motiif` → **Custom domains** → **Set up a custom domain** → `motiif.one` → Activate
   (Cloudflare adds a proxied CNAME `motiif.one → motiif.pages.dev`). Repeat for `www.motiif.one`.
   - 2026-12-17: registry now lists `aaden.ns.cloudflare.com`, `meiling.ns.cloudflare.com` (seen via 1.1.1.1);
     zone still has no records, so `motiif.one` has no A/CNAME until step 4.
   - 2026-12-17: `motiif.one` custom domain Active, SSL enabled. Public DNS: A `104.21.4.215`, `172.67.132.131`
     (+ AAAA), proxied. Checks (pinned to that IP): `/`, `/guide`, `/changelog`, `/privacy` 200; `/guide.html` 308;
     `/nope` 404; `http://` → 301 `https://`; TLS certificate verifies; `Server: cloudflare`; HSTS present.
     An office proxy (squid) may keep its cached "no records" answer for a while - not a site problem.
     `www.motiif.one` (added later the same day): A `104.21.4.215`, `172.67.132.131`, proxied; `https://www.motiif.one/`
     → 301 `https://motiif.one/`, path and query kept (`/guide?x=1`); `http://www` → `https://www` → apex; TLS verifies.
     The office proxy resolved `motiif.one` normally again (200) by the time of the www check.
5. `www` → apex: already done by `functions/_middleware.js` (301). No redirect rule needed.
6. Later (redirect of the old domain): add `nuqta.zyrak.uz` as a third custom domain, then at the
   `zyrak.uz` DNS change `nuqta` CNAME from `ahisroilov.github.io` to `motiif.pages.dev`.

### Domain note for Phase 4

Cloudflare Pages can attach an **apex** domain (`motiif.one`) only when the domain's nameservers are on
Cloudflare. Option (b) "keep registrar DNS + CNAME" works for `www.motiif.one` only.

## Phase 5 - Cleanup (started 2026-12-17)

- [x] No `netlify.toml` or Netlify-only code exists in the repo - nothing to remove.
- [x] README rewritten for Cloudflare Pages.
- [ ] Netlify: delete the site `nuqtasite.netlify.app` (user, in Netlify → Site configuration → Delete site).
  Safe: nothing links to it and its files are a copy of `main`.
- [ ] `nuqta.zyrak.uz` (user): add it as a custom domain on project `motiif`; at the `zyrak.uz` DNS change
  `nuqta` CNAME `ahisroilov.github.io` → `motiif.pages.dev`. Then verify it 301s to `https://motiif.one`
  with path kept (the app's Buy button opens `https://nuqta.zyrak.uz/#pricing`).
- [ ] After that check: turn off GitHub Pages (repo Settings → Pages → Unpublish / source None) and
  delete the `CNAME` file.
- [ ] Separate, app repo: change the Buy link in `src/windows/welcome/Welcome.svelte` to
  `https://motiif.one/#pricing` in the next release.

