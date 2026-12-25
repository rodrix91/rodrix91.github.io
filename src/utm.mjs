// Single helper for outbound checkout links (Whop / Gumroad).
// Every such link gets utm_source=vektor-main, utm_medium=<section>, utm_campaign=<offer>, utm_content=<placement>.
export const UTM_SOURCE = 'vektor-main';
const CHECKOUT_HOST = /(^|\.)(whop\.com|gumroad\.com)$/i;
export const isCheckout = (url) => { try { return CHECKOUT_HOST.test(new URL(url).hostname); } catch { return false; } };
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function withUtm(url, { medium, campaign, content }) {
  if (!isCheckout(url)) return url;
  for (const [k, v] of Object.entries({ medium, campaign, content })) if (!v) throw new Error('withUtm: missing ' + k + ' for ' + url);
  const u = new URL(url);
  u.searchParams.set('utm_source', UTM_SOURCE);
  u.searchParams.set('utm_medium', slug(medium));
  u.searchParams.set('utm_campaign', slug(campaign));
  u.searchParams.set('utm_content', slug(content));
  return u.toString();
}

// Post-build safety net: any Whop/Gumroad href left without UTM (e.g. auto-linked in legal text) gets tagged by page.
export function tagCheckoutLinks(html, pageTag) {
  return html.replace(/href="(https:\/\/(?:[a-z0-9-]+\.)?(?:whop\.com|gumroad\.com)[^"]*)"/gi, (m, raw) => {
    const url = raw.replace(/&amp;/g, '&');
    if (/[?&]utm_source=/.test(url)) return m;
    const tagged = withUtm(url, { medium: pageTag, campaign: 'checkout', content: 'auto-link' });
    return 'href="' + tagged.replace(/&/g, '&amp;') + '"';
  });
}
