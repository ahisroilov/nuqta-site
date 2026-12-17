# Motif site

Marketing site for Motif, live at https://motiif.one.

Plain static HTML/CSS/JS, no framework. Hosted on **Cloudflare Pages** (project `motiif`, Git integration):
every push to `main` runs `npm run build`, which copies the public files into `dist/`, and publishes it.
`functions/_middleware.js` redirects `www.motiif.one` and `nuqta.zyrak.uz` to `motiif.one`.

- Local preview: `npm run build` then `npx wrangler pages dev dist`
- Manual deploy (fallback): `npm run deploy:cf`
- When `style.css` or `app.js` change, bump their `?v=` in every page.
- Price: $9.99 launch price until 2027-03-01, then $14.99. On March 1 change it in Polar and in `index.html`
  (meta description, og:description, hero line, pricing block, FAQ, final button).

Migration history and exact settings: [DEPLOY.md](DEPLOY.md).
