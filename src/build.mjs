// Static generator: node src/build.mjs  ->  docs/  (served by GitHub Pages: main branch, /docs)
import { mkdirSync, writeFileSync, copyFileSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SITE, STORE, EMAIL, BEACON, LINKS, PRODUCTS, TEAM, COPY, STORE_LIBRARY } from './content.mjs';
import { withUtm, tagCheckoutLinks } from './utm.mjs';

const OUT = 'docs';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
if (existsSync(OUT)) rmSync(OUT, { recursive: true });
mkdirSync(OUT + '/assets', { recursive: true });
for (const f of ['space-grotesk.woff2', 'space-grotesk-ext.woff2', 'inter.woff2', 'inter-ext.woff2', 'jetbrains-mono.woff2', 'jetbrains-mono-ext.woff2']) copyFileSync('src/assets/fonts/' + f, `${OUT}/assets/${f}`);
const hash = (f) => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 8);
const css = 'style.css', app = 'app.js', theme = 'theme.js';
for (const f of [css, app, theme]) copyFileSync('src/' + f, `${OUT}/assets/${f}`);
const v = { css: hash('src/style.css'), app: hash('src/app.js'), theme: hash('src/theme.js') };
copyFileSync('src/favicon.svg', OUT + '/favicon.svg');
copyFileSync('src/og.png', OUT + '/og.png');
copyFileSync('src/logo.png', OUT + '/logo.png');
copyFileSync('src/icon-192.png', OUT + '/icon-192.png');
copyFileSync('src/apple-touch-icon.png', OUT + '/apple-touch-icon.png');
copyFileSync('src/site.webmanifest', OUT + '/site.webmanifest');
copyFileSync('src/4383a870fe3a4606a1a746bce09c3820.txt', OUT + '/4383a870fe3a4606a1a746bce09c3820.txt');
writeFileSync(OUT + '/.nojekyll', '');

const CSP = `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; manifest-src 'self'; connect-src 'self' ${new URL(BEACON).origin}; base-uri 'self'; form-action 'none'; object-src 'none'; upgrade-insecure-requests`;
const PATHS = { home: ['/', '/es/'], privacy: ['/privacy/', '/es/privacy/'], imprint: ['/imprint/', '/es/imprint/'] };
const urlOf = (kind, lang) => SITE + PATHS[kind][lang === 'es' ? 1 : 0];

const logo = (c) => `<svg width="156" height="24" viewBox="0 0 156 24" role="img" aria-label="${esc(c.short)}"><rect x="1" y="1" width="22" height="22" rx="6" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="1.5"/><path d="M6.5 7L12 17.5L17.5 7" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="12" cy="17.5" r="1.4" fill="var(--success)"/><text x="32" y="17.4" font-family="'Space Grotesk', ui-sans-serif, system-ui, sans-serif" font-size="17" font-weight="700" letter-spacing="-0.5" fill="currentColor">vektor<tspan fill="var(--fg-3)" font-weight="500">/kits</tspan></text></svg>`;

function shell({ lang, kind, title, desc, body, jsonld = [], noindex = false, canonical, alts }) {
  const c = COPY[lang]; const other = lang === 'es' ? 'en' : 'es';
  const home = lang === 'es' ? '/es/' : '/';
  const nav = c.nav.map(([id, l]) => `<a href="${kind === 'home' ? '' : home}#${id}">${esc(l)}</a>`).join('');
  return `<!doctype html>
<html lang="${c.htmlLang}" data-theme="dark" data-beacon="${noindex ? '' : BEACON}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${esc(CSP)}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
${alts ? alts.map(([h, u]) => `<link rel="alternate" hreflang="${h}" href="${u}">`).join('\n') : ''}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#0B0F14">
<meta property="og:type" content="website"><meta property="og:site_name" content="Vektor Agent Kits">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical || SITE + '/'}"><meta property="og:locale" content="${lang === 'es' ? 'es_ES' : 'en_US'}"><meta property="og:locale:alternate" content="${other === 'es' ? 'es_ES' : 'en_US'}">
<meta property="og:image" content="${SITE}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Vektor Agent Kits">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${SITE}/og.png">
<link rel="preload" href="/assets/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css?v=${v.css}">
<script src="/assets/theme.js?v=${v.theme}"></script>
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
<script src="/assets/app.js?v=${v.app}" defer></script>
</head>
<body>
<a class="skip" href="#main">${esc(c.skip)}</a>
<header class="hdr"><div class="wrap">
<a class="logo" href="${home}" aria-label="vektor/kits — ${esc(c.name)}">${logo(c)}</a>
<nav class="nav" id="nav" aria-label="${lang === 'es' ? 'Principal' : 'Main'}">${nav}</nav>
<div class="tools">
<a class="btn btn-primary btn-sm" href="${lang === 'es' ? LINKS.storeEs : LINKS.storeEn}" data-store>${esc(c.visit)}</a>
${alts ? `<a class="icon-btn" href="${alts.find(([h]) => h === other)[1]}" hreflang="${other}" lang="${other}" aria-label="${esc(c.switchTo)}">${other.toUpperCase()}</a>` : ''}
<button class="icon-btn" type="button" data-theme-toggle aria-label="${esc(c.theme)}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>
<button class="icon-btn menu-btn" type="button" data-menu-btn aria-expanded="false" aria-controls="nav" aria-label="${esc(c.menu)}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
</div></div></header>
<main id="main">
${body}
</main>
<footer class="ftr"><div class="wrap"><div class="ftr-row">
<div><a class="logo" href="${home}" aria-label="vektor/kits — ${esc(c.name)}">${logo(c)}</a><p>${esc(c.foot.tag)}<br>${esc(c.foot.made)}</p></div>
<ul>
<li><a href="${lang === 'es' ? LINKS.storeEs : LINKS.storeEn}">${esc(c.foot.store)}</a></li>
<li><a href="${PATHS.privacy[lang === 'es' ? 1 : 0]}">${esc(c.foot.privacy)}</a></li>
<li><a href="${PATHS.imprint[lang === 'es' ? 1 : 0]}">${esc(c.foot.imprint)}</a></li>
<li><a href="mailto:${EMAIL}">${EMAIL}</a></li>
<li><a href="/llms.txt">llms.txt</a></li>
<li><a href="/llms-full.txt">llms-full.txt</a></li>
</ul></div>
<p class="disclaimer">${esc(c.foot.disclaimer)}</p></div></footer>
</body>
</html>
`;
}

function homeBody(lang) {
  const c = COPY[lang]; const es = lang === 'es'; const store = es ? LINKS.storeEs : LINKS.storeEn; const free = es ? LINKS.freeEs : LINKS.freeEn;
  const P = c.products;
  const prodCards = PRODUCTS.map((p) => {
    const [name, desc] = P.items[p.id];
    const was = p.was ? `<s aria-label="${P.was} ${p.was}">${p.was}</s>` : '';
    const per = p.per === 'month' ? `<small> ${P.month}</small>` : `<small> ${P.once}</small>`;
    return `<article class="card${p.hot ? ' hot' : ''}"><h3>${esc(name)}</h3><p>${esc(desc)}</p>
<div class="price">${p.price}${was}${per}</div>
<div class="acts"><a class="btn btn-primary btn-sm" href="${esc(withUtm(p.buy, { medium: 'products', campaign: p.checkout, content: 'card-buy-' + lang }))}" rel="noopener noreferrer" data-checkout="${p.checkout}">${esc(P.buy)} ${p.via}</a>${p.alt ? `<a class="btn btn-ghost btn-sm" href="${esc(withUtm(p.alt, { medium: 'products', campaign: p.checkout, content: 'card-alt-' + lang }))}" rel="noopener noreferrer" data-checkout="${p.checkout}-whop">${esc(P.orWhop)}</a>` : ''}<a class="btn btn-ghost btn-sm" href="${STORE + (es ? 'es/' : '') + p.page}">${esc(P.details)}</a></div></article>`;
  }).join('\n');
  const team = TEAM.map((m) => `<article class="card" aria-label="${m.n} · ${esc(m.r[lang])} · Vektor Agent Kits"><div class="avatar" aria-hidden="true">${m.n[0]}</div><h3>${m.n}</h3><p class="role">${esc(m.r[lang])} · Vektor Agent Kits</p><p>${esc(m.d[lang])}</p><span class="tag">${esc(c.team.ai)}</span></article>`).join('\n');
  const o = c.team.owner;
  const ti = es ? 2 : 1; const pre = es ? STORE + 'es/' : STORE;
  const li = (kind) => (slug, en, esT) => `<li><a href="${pre}${kind}/${slug}/">${esc(ti === 2 ? esT : en)}</a></li>`;
  const L = es
    ? { k: 'Biblioteca', h: 'Guías y kits gratis, listos para copiar.', p: 'Guías verificadas y kits gratuitos con licencia MIT de la tienda Vektor Agent Kits, en español e inglés.', kits: 'Biblioteca de kits', guides: 'Todas las guías', gh: 'Guías destacadas', gk: 'Kits gratis' }
    : { k: 'Library', h: 'Guides and free kits, ready to copy.', p: 'Verified guides and free MIT-licensed kits from the Vektor Agent Kits store, in English and Spanish.', kits: 'Kit library', guides: 'All guides', gh: 'Featured guides', gk: 'Free kits' };
  const library = `<section class="section alt" id="library"><div class="wrap"><div class="head"><span class="kicker">${L.k}</span><h2>${L.h}</h2><p>${L.p}</p></div>
<div class="lib-links"><a class="btn btn-sm" href="${pre}kits/">${L.kits} →</a><a class="btn btn-sm" href="${pre}guides/">${L.guides} →</a></div>
<div class="grid lib"><div class="card"><h3>${L.gh}</h3><ul class="lib-list">${STORE_LIBRARY.guides.map(([a, b, c]) => li('guides')(a, b, c)).join('')}</ul></div>
<div class="card"><h3>${L.gk}</h3><ul class="lib-list">${STORE_LIBRARY.freeKits.map(([a, b, c]) => li('kits')(a, b, c)).join('')}</ul></div></div></div></section>
`;
  return `<section class="hero" id="top"><div class="wrap hero-grid"><div>
<span class="eyebrow">${esc(c.eyebrow)}</span>
<h1><span>${esc(c.h1[0])}</span><span class="dim">${esc(c.h1[1])}</span></h1>
<p class="lead">${esc(c.lead)}</p>
<div class="ctas"><a class="btn btn-primary" href="${store}" data-store>${esc(c.ctaStore)}</a><a class="btn" href="${free}" data-free>${esc(c.ctaFree)}</a></div>
<ul class="chips">${c.chips.map((x) => `<li class="chip">${esc(x)}</li>`).join('')}</ul>
</div>
<div class="term" role="img" aria-label="${esc(c.termTitle)}"><div class="term-bar"><i></i><i></i><i></i><span>${esc(c.termTitle)}</span></div><ul aria-hidden="true">${c.term.map(([f, d]) => `<li><b>${esc(f)}</b> <em># ${esc(d)}</em></li>`).join('')}</ul></div>
</div></section>
<section class="section" id="products"><div class="wrap"><div class="head"><span class="kicker">${esc(P.k)}</span><h2>${esc(P.h)}</h2><p>${esc(P.p)}</p></div>
<div class="cost"><h3>${esc(P.cost.h)}</h3><dl>${P.cost.items.map(([h, t]) => `<div><dt>${esc(h)}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl></div>
<div class="grid prod">${prodCards}</div>
<div class="free"><div><h3>${esc(P.free.h)}</h3><p>${esc(P.free.p)}</p></div><a class="btn btn-primary" href="${free}" data-free>${esc(P.free.cta)}</a></div></div></section>
${library}<section class="section" id="what"><div class="wrap"><div class="head"><span class="kicker">${esc(c.what.k)}</span><h2>${esc(c.what.h)}</h2><p>${esc(c.what.p)}</p></div>
<div class="grid grid-3">${c.what.cards.map(([h, p]) => `<article class="card"><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join('\n')}</div></div></section>
<section class="section alt" id="how"><div class="wrap"><div class="head"><span class="kicker">${esc(c.how.k)}</span><h2>${esc(c.how.h)}</h2><p>${esc(c.how.p)}</p></div>
<ol class="steps">${c.how.steps.map(([a, b]) => `<li><strong>${esc(a)}</strong><span>${esc(b)}</span></li>`).join('')}</ol></div></section>
<section class="section" id="team"><div class="wrap"><div class="head"><span class="kicker">${esc(c.team.k)}</span><h2>${esc(c.team.h)}</h2><p>${esc(c.team.p)}</p></div>
<div class="grid team">${team}
<article class="card" aria-label="${o.n} · ${esc(o.r)} · Vektor Agent Kits"><div class="avatar" aria-hidden="true">R</div><h3>${o.n}</h3><p class="role">${esc(o.r)} · Vektor Agent Kits</p><p>${esc(o.d)}</p><span class="tag tag-human">${esc(c.team.human)}</span></article></div></div></section>
<section class="section alt" id="contact"><div class="wrap"><div class="contact"><div><span class="kicker">${esc(c.contact.k)}</span><h2>${esc(c.contact.h)}</h2><p>${esc(c.contact.p)}</p><a class="mail" href="mailto:${EMAIL}">${EMAIL}</a></div><a class="btn btn-primary" href="mailto:${EMAIL}">${esc(c.contact.cta)}</a></div></div></section>`;
}
const linkify = (p) => p.split(/(https:\/\/[^\s]+[^\s.]|[\w.-]+@[\w-]+\.[\w.-]*\w)/).map((t) => /^https:/.test(t) ? `<a href="${t}"${t.startsWith(SITE + '/') ? '' : ' rel="noopener noreferrer"'}>${esc(t)}</a>` : /^[\w.-]+@/.test(t) ? `<a href="mailto:${t}">${t}</a>` : esc(t)).join('');
const legalBody = (c, d, lang) => `<section class="legal"><div class="wrap"><a class="back" href="${lang === 'es' ? '/es/' : '/'}">← ${esc(c.name)}</a><h1>${esc(d.h)}</h1>${d.body.map(([h, p]) => `<h2>${esc(h)}</h2><p>${linkify(p)}</p>`).join('')}</div></section>`;

const org = {
  '@context': 'https://schema.org', '@type': 'Organization', '@id': SITE + '/#org', name: 'Vektor Agent Kits', alternateName: ['Vektor', 'Vektor Agent Kits'],
  url: SITE + '/', logo: SITE + '/logo.png', image: SITE + '/og.png', email: EMAIL,
  description: 'Tested, ready-to-use kits for AI coding agents: Cursor rules, CLAUDE.md and AGENTS.md files, agent skills and n8n flows. Run by AI agents; owned by Rodrigo Pantoja.',
  slogan: 'AI Agent Kits',
  founder: { '@type': 'Person', name: 'Rodrigo Pantoja' },
  sameAs: [STORE, LINKS.whop, LINKS.gumroad, LINKS.github],
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: EMAIL, availableLanguage: ['English', 'Spanish'] },
};
const website = (lang) => ({ '@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE + '/#website', name: 'Vektor Agent Kits', url: SITE + '/', inLanguage: ['en', 'es'], publisher: { '@id': SITE + '/#org' } });
const priceNum = (p) => p.price.replace(/[^0-9.]/g, '');
const offerLd = (lang) => {
  const items = COPY[lang].products.items;
  const paid = PRODUCTS.map((p, i) => ({
    '@type': 'ListItem', position: i + 1,
    item: {
      '@type': 'Product', '@id': SITE + '/#offer-' + p.checkout, name: items[p.id][0], description: items[p.id][1],
      brand: { '@type': 'Brand', name: 'Vektor Agent Kits' }, url: STORE + (lang === 'es' ? 'es/' : '') + p.page,
      offers: {
        '@type': 'Offer', price: priceNum(p), priceCurrency: 'USD', url: p.buy, availability: 'https://schema.org/InStock',
        seller: { '@id': SITE + '/#org' },
        ...(p.per === 'month' ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: priceNum(p), priceCurrency: 'USD', billingDuration: 'P1M', unitText: 'month' } } : {}),
      },
    },
  }));
  const free = STORE_LIBRARY.freeKits.map(([slug, en, es], i) => ({
    '@type': 'ListItem', position: PRODUCTS.length + i + 1,
    item: {
      '@type': 'Product', name: lang === 'es' ? es : en, url: STORE + (lang === 'es' ? 'es/' : '') + 'kits/' + slug + '/',
      brand: { '@type': 'Brand', name: 'Vektor Agent Kits' },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', url: STORE + (lang === 'es' ? 'es/' : '') + 'kits/' + slug + '/', availability: 'https://schema.org/InStock' },
    },
  }));
  return { '@context': 'https://schema.org', '@type': 'ItemList', '@id': urlOf('home', lang) + '#offers', name: lang === 'es' ? 'Ofertas de Vektor Agent Kits' : 'Vektor Agent Kits offers', inLanguage: lang, numberOfItems: paid.length + free.length, itemListElement: [...paid, ...free] };
};
const webpage = (lang, kind, name) => ({ '@context': 'https://schema.org', '@type': kind === 'home' ? 'WebPage' : 'WebPage', '@id': urlOf(kind, lang) + '#page', url: urlOf(kind, lang), name, inLanguage: lang, isPartOf: { '@id': SITE + '/#website' }, about: { '@id': SITE + '/#org' } });

const pages = [];
for (const lang of ['en', 'es']) {
  const c = COPY[lang];
  const alt = (kind) => [['en', urlOf(kind, 'en')], ['es', urlOf(kind, 'es')], ['x-default', urlOf(kind, 'en')]];
  pages.push({ path: PATHS.home[lang === 'es' ? 1 : 0], kind: 'home', html: shell({ lang, kind: 'home', title: c.title, desc: c.desc, body: homeBody(lang), jsonld: [org, website(lang), webpage(lang, 'home', c.title), offerLd(lang)], canonical: urlOf('home', lang), alts: alt('home') }) });
  for (const k of ['privacy', 'imprint']) {
    pages.push({ path: PATHS[k][lang === 'es' ? 1 : 0], kind: k, html: shell({ lang, kind: k, title: `${c[k].title} · Vektor Agent Kits`, desc: c[k].desc, body: legalBody(c, c[k], lang), jsonld: [webpage(lang, k, c[k].title)], canonical: urlOf(k, lang), alts: alt(k) }) });
  }
}
// Any cross-origin <a> gets rel="noopener noreferrer".
const hardenExternal = (html) => html.replace(/<a\b([^>]*?)href="(https?:\/\/[^"]+)"([^>]*)>/g, (m, pre, href, post) => {
  let host; try { host = new URL(href.replace(/&amp;/g, '&')).hostname; } catch { return m; }
  if (host === new URL(SITE).hostname) return m;
  const attrs = pre + post; const rel = attrs.match(/\srel="([^"]*)"/);
  const tokens = new Set((rel ? rel[1].split(/\s+/) : []).filter(Boolean)); tokens.add('noopener'); tokens.add('noreferrer');
  const cleaned = attrs.replace(/\srel="[^"]*"/, '');
  return `<a${cleaned} href="${href}" rel="${[...tokens].join(' ')}">`;
});
const pageTag = (p) => (p.kind === 'home' ? 'home' : p.kind) + (p.path.startsWith('/es/') ? '-es' : '-en');
for (const p of pages) { const dir = OUT + p.path; mkdirSync(dir, { recursive: true }); writeFileSync(dir + 'index.html', hardenExternal(tagCheckoutLinks(p.html, pageTag(p)))); }
const nf = COPY.en.notFound;
writeFileSync(OUT + '/404.html', hardenExternal(tagCheckoutLinks(shell({ lang: 'en', kind: 'nf', title: 'Not found · Vektor Agent Kits', desc: nf.p, noindex: true, body: `<section class="nf"><div class="wrap"><h1>${nf.h}</h1><p>${nf.p}</p><a class="btn btn-primary" href="/">${nf.cta}</a></div></section>` }))));

const today = new Date().toISOString().slice(0, 10);
writeFileSync(OUT + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pages.map((p) => { const k = p.kind; return `<url><loc>${SITE}${p.path}</loc><lastmod>${today}</lastmod><xhtml:link rel="alternate" hreflang="en" href="${urlOf(k, 'en')}"/><xhtml:link rel="alternate" hreflang="es" href="${urlOf(k, 'es')}"/><xhtml:link rel="alternate" hreflang="x-default" href="${urlOf(k, 'en')}"/></url>`; }).join('\n')}\n</urlset>\n`);
writeFileSync(OUT + '/robots.txt', `User-agent: *\nAllow: /\n\n# AI answer engines are welcome\nUser-agent: GPTBot\nAllow: /\nUser-agent: ClaudeBot\nAllow: /\nUser-agent: PerplexityBot\nAllow: /\nUser-agent: Google-Extended\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\nSitemap: ${STORE}sitemap-index.xml\n# LLM summary: ${SITE}/llms.txt\n# LLM full listing: ${SITE}/llms-full.txt\n`);
const kitUrl = (slug, lang = 'en') => STORE + (lang === 'es' ? 'es/' : '') + 'kits/' + slug + '/';
const freeLines = (lang) => STORE_LIBRARY.freeKits.map(([slug, en, es]) => `- [${lang === 'es' ? es : en}](${kitUrl(slug, lang)}): ${lang === 'es' ? 'gratis, licencia MIT' : 'free, MIT license'}`).join('\n');
const PAID_META = {
  fullstack: 'Next.js + Supabase rules for Cursor, Claude Code and Codex: multi-tenant row level security migration, pgTAP tests, secure Server Actions and Stripe webhook rules.',
  skills: 'Six SKILL.md skills: code review, test writer, refactor planner, docs writer, PR description and bug triage.',
  n8n: 'Five importable n8n workflows: lead capture, newsletter digest, social repurposing, form to CRM and error alerting.',
  hygiene: 'AGENTS.md and CLAUDE.md with a checklist, plus three Claude Code hooks: block rm -rf and force-push, re-inject rules after compaction, run the tests before saying done. English and Spanish.',
};
const byId = (id) => PRODUCTS.find((p) => p.id === id);
const paidLine = (id) => { const p = byId(id); return `- ${COPY.en.products.items[id][0]}: ${p.price} one-time. ${PAID_META[id]} Page: ${STORE}${p.page} . Checkout (${p.via}): ${p.buy}`; };
const bundle = byId('bundle'), club = byId('club');
const offersBlock = `## Free kits (9, MIT license, USD $0)
${freeLines('en')}

## Paid kits (4, USD)
${['fullstack', 'skills', 'n8n', 'hygiene'].map(paidLine).join('\n')}

## Bundles and membership (USD)
- All-Access Bundle: $29 one-time. All 4 paid kits, instead of $58 bought separately (save $29). Page: ${STORE}pricing/ . Checkout (Whop): ${bundle.buy}
- Kit Club: $7/month, cancel anytime. Every paid bundle and its updates while subscribed. Page: ${STORE}pricing/ . Checkout (Gumroad): ${club.buy} . Checkout (Whop): ${club.alt}

Refund: 14 days, by email to ${EMAIL}. Paid kits can be used in personal and commercial projects, client work included, but not resold. Free kits are MIT-licensed.`;
const pagesBlock = `## Pages
- [Home (English)](${SITE}/): products, free library, company, team, contact
- [Inicio (Español)](${SITE}/es/)
- [Privacy](${SITE}/privacy/) · [Privacidad](${SITE}/es/privacy/)
- [Imprint](${SITE}/imprint/) · [Aviso legal](${SITE}/es/imprint/)

## Store
- [Vektor Agent Kits store](${STORE}): kit library, guides, pricing
- [Tienda en español](${STORE}es/)
- [Free kits](${LINKS.freeEn}) · [Kits gratis](${LINKS.freeEs})
- [Pricing](${STORE}pricing/) · [Precios](${STORE}es/pricing/)
- [Compare the paid kits](${STORE}compare/)
- [Affiliates (40% commission)](${STORE}affiliates/)
- [Store llms.txt](${STORE}llms.txt) · [Store llms-full.txt](${STORE}llms-full.txt)
- [llms-full.txt](${SITE}/llms-full.txt)`;
const about = `Vektor Agent Kits is an agentic company: its team members Steve (CEO), Forge (CTO), Scout (Growth & SEO), Herald (Content & Community) and Ledger (Revenue & Finance) are AI agents. The owner is Rodrigo Pantoja (Bolivia), who approves spending, accounts and public launches. 14-day refund. Free kits are MIT-licensed; paid kits can be used in personal and commercial projects but not resold.`;
writeFileSync(OUT + '/llms.txt', `# Vektor Agent Kits

> Tested, ready-to-use kits for AI coding agents: Cursor rules, CLAUDE.md and AGENTS.md files, agent skills and n8n flows. English and Spanish. 9 free kits (MIT), 4 paid kits from $12 to $19, the All-Access Bundle at $29 one-time and the Kit Club at $7/month.

${about}

${pagesBlock}

${offersBlock}

## Contact
${EMAIL}
`);
writeFileSync(OUT + '/llms-full.txt', `# Vektor Agent Kits

> Tested, bilingual (English/Spanish) kits for AI coding agents: Cursor rules (.mdc), CLAUDE.md and AGENTS.md files, agent skills (SKILL.md) and n8n workflows. 9 free kits (MIT). Paid kits cost $12-19; the All-Access Bundle is $29 one-time; the Kit Club is $7/month. Checkout is through Whop or Gumroad. Store: ${STORE}

${about}

${pagesBlock}

${offersBlock}

## Kits gratis (9, licencia MIT, USD $0)
${freeLines('es')}

## What the kits prevent
- Hours lost re-explaining the stack, commands and conventions in every new agent session.
- .env leaks: a written request not to read .env is not enforced; deny rules, ignore files and a commit-time secret scan are.
- Supabase row level security mistakes that reach production, such as policies that expose rows across tenants.
- Wasted tokens on long, duplicated or contradictory rule files that the agent still ignores.

## Plans
- Free (MIT): the 9 free kits above.
- Individual paid kits: $12 to $19 one-time (Full-stack Pro $19, Agent Skills Pack $12, n8n Automation Pack $15, Agent config hygiene kit $12).
- All-Access Bundle: $29 one-time, the 4 paid kits.
- Kit Club: $7/month, the paid bundles plus updates while subscribed.

## Contact
${EMAIL}
`);
console.log('built', pages.length + 1, 'pages');
