# Motif site

Marketing site for Motif, live at https://motiif.one.

Plain static HTML/CSS/JS, no framework. Hosted on **Cloudflare Pages** (project `motiif`, Git integration):
every push to `main` runs `npm run build`, which copies the public files into `dist/`, and publishes it.
`functions/_middleware.js` redirects `www.motiif.one` and `nuqta.zyrak.uz` to `motiif.one`.

- Local preview: `npm run build` then `npx wrangler pages dev dist`
- Manual deploy (fallback): `npm run deploy:cf`
- When `style.css` or `app.js` change, bump their `?v=` in every page.

Migration history and exact settings: [DEPLOY.md](DEPLOY.md).
