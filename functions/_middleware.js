// Sends the old domain and www to https://motiif.one, keeping path and query.
// nuqta.zyrak.uz is linked from installed Motif apps (Buy button) and its DNS is
// not on Cloudflare, so a redirect rule there is not possible; _redirects cannot
// match hosts. _routes.json keeps static assets out of this function.
const CANONICAL = 'motiif.one';
const REDIRECT_HOSTS = new Set(['nuqta.zyrak.uz', 'www.motiif.one']);

export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (REDIRECT_HOSTS.has(url.hostname)) {
    url.protocol = 'https:';
    url.hostname = CANONICAL;
    url.port = '';
    return Response.redirect(url.toString(), 301);
  }
  return next();
}
