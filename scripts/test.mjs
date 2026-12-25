// Offline checks on docs/ (build first). External link status is checked with `node scripts/test.mjs --external` or against the live site with `--live`.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { serve } from './serve.mjs';
import { SITE, STORE, PRODUCTS, TEAM, EMAIL } from '../src/content.mjs';

const LIVE = process.argv.includes('--live'); const EXT = process.argv.includes('--external') || LIVE;
let fails = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fails++; };
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const htmls = walk('docs').filter((f) => f.endsWith('.html'));
const PAGES = ['/', '/es/', '/privacy/', '/es/privacy/', '/imprint/', '/es/imprint/'];

// --- static content rules
const all = walk('docs').filter((f) => /\.(html|txt|xml)$/.test(f)).map((f) => [f, readFileSync(f, 'utf8')]);
for (const [f, t] of all) ok(!/RODRX_NOVA|linkedin\.com|instagram\.com|x\.com\/|twitter\.com\/(?!intent)/i.test(t.replace(/<meta name="twitter:[^>]*>/g, '')), `no personal social / LinkedIn links: ${f}`);
for (const [f, t] of all) ok(!/(sk_live|api[_-]?key|secret|token)=?["':]?\s*[A-Za-z0-9]{24,}/i.test(t), `no secret-looking strings: ${f}`);
const ids = [...readFileSync('docs/index.html', 'utf8').matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
ok(['what', 'how', 'team', 'products', 'contact'].every((i) => ids.includes(i)), 'home sections present');
for (const lang of ['en', 'es']) {
  const h = readFileSync(lang === 'es' ? 'docs/es/index.html' : 'docs/index.html', 'utf8');
  ok(TEAM.every((m) => h.includes(`aria-label="${m.n} · `) && h.includes(`· Vektor Agent Kits"`)), `team cards uniform (${lang})`);
  ok((h.match(/class="tag">(AI agent|Agente de IA)</g) || []).length === 5 && /Rodrigo Pantoja/.test(h), `5 AI-agent badges + owner (${lang})`);
  for (const p of PRODUCTS) ok(h.includes(`href="${p.buy}?utm_source=vektor-main&amp;`) && h.includes(`>${p.price}`), `product ${p.id} price ${p.price} + checkout link (${lang})`);
  ok(h.includes(EMAIL) && h.includes('14'), `contact + refund (${lang})`);
  const ld = [...h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const org = ld.find((x) => x['@type'] === 'Organization'); const web = ld.find((x) => x['@type'] === 'WebSite');
  ok(org && web && org.sameAs.every((u) => /^https:\/\/(rodrix91\.github\.io\/rodrix-agent-kits\/|whop\.com\/rodrixagentkits\/|rodrix91\.gumroad\.com\/|github\.com\/rodrix91\/rodrix-agent-kits)/.test(u)), `Organization + WebSite JSON-LD, sameAs only Rodrix-owned (${lang})`);
}
for (const [f, t] of all.filter(([f]) => f.endsWith('index.html'))) {
  const alts = [...t.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => m[1]);
  ok(alts.includes('en') && alts.includes('es') && alts.includes('x-default') && /<link rel="canonical"/.test(t) && /og:image/.test(t), `hreflang + canonical + OG: ${f}`);
}
const sm = readFileSync('docs/sitemap.xml', 'utf8'); ok(PAGES.every((p) => sm.includes(`<loc>${SITE}${p}</loc>`)), 'sitemap lists all 6 pages');
ok(/Sitemap: https:\/\/rodrix91\.github\.io\/sitemap\.xml/.test(readFileSync('docs/robots.txt', 'utf8')), 'robots.txt sitemap');
ok(readFileSync('docs/llms.txt', 'utf8').includes(EMAIL), 'llms.txt');

// --- internal links resolve
for (const [f, t] of all.filter(([f]) => f.endsWith('.html'))) for (const m of t.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
  const p = m[1]; if (p.startsWith('//')) continue; const path = join('docs', p.endsWith('/') ? p + 'index.html' : p);
  if (!existsSync(path)) ok(false, `internal link ${p} in ${f}`);
}
ok(true, 'internal links checked');
// library section: plain <a> links in built HTML to store /kits/, guides index, 6 guides, all free kits (EN + ES)
for (const [f, pre] of [['docs/index.html', 'https://rodrix91.github.io/rodrix-agent-kits/'], ['docs/es/index.html', 'https://rodrix91.github.io/rodrix-agent-kits/es/']]) {
  const h = readFileSync(f, 'utf8'); const i = h.indexOf('id="library"'); const sec = i < 0 ? '' : h.slice(i, h.indexOf('</section>', i));
  const links = new Set([...sec.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]));
  ok(links.has(pre + 'kits/') && links.has(pre + 'guides/'), `library links store kits + guides index: ${f}`);
  ok([...links].filter((u) => u.startsWith(pre + 'guides/') && u !== pre + 'guides/').length >= 6, `library links 6 guides: ${f}`);
  ok([...links].filter((u) => u.startsWith(pre + 'kits/') && u !== pre + 'kits/').length >= 9, `library links free kits: ${f}`);
  ok(!/<script|<button|onclick/.test(sec), `library links are plain HTML: ${f}`);
}


// --- browser checks
const base = LIVE ? SITE : 'http://localhost:4412'; const server = LIVE ? null : await serve(4412);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || (existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined) });
try {
  for (const theme of ['dark', 'light']) for (const [w, h, n] of [[1280, 800, 'desktop'], [390, 844, 'mobile']]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } }); await ctx.addInitScript((t) => localStorage.setItem('theme', t), theme);
    for (const p of PAGES) {
      const page = await ctx.newPage(); const errs = [];
      page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); page.on('pageerror', (e) => errs.push(String(e)));
      const r = await page.goto(base + p, { waitUntil: 'networkidle' });
      ok(r.status() === 200, `200 ${p} ${theme}/${n}`);
      const ax = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      ok(ax.violations.length === 0, `axe 0 violations ${p} ${theme}/${n}${ax.violations.length ? ' ' + ax.violations.map((v) => v.id + ':' + v.nodes.map((x) => x.target).join('|')).join(';') : ''}`);
      ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `no horizontal overflow ${p} ${theme}/${n}`);
      ok(errs.length === 0, `no console/CSP errors ${p} ${theme}/${n}${errs.length ? ' ' + errs[0] : ''}`);
      await page.close();
    }
    await ctx.close();
  }
  // mobile menu + theme toggle + language switch
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } }); await page.goto(base + '/');
  await page.click('[data-menu-btn]'); ok(await page.locator('#nav').isVisible() && (await page.getAttribute('[data-menu-btn]', 'aria-expanded')) === 'true', 'mobile menu opens');
  await page.click('#nav a[href="#team"]'); ok(!(await page.locator('#nav').isVisible()), 'mobile menu closes after link');
  const before = await page.evaluate(() => document.documentElement.dataset.theme); await page.click('[data-theme-toggle]');
  ok((await page.evaluate(() => document.documentElement.dataset.theme)) !== before, 'theme toggle works');
  await page.click('a[hreflang="es"]'); ok(page.url().endsWith('/es/'), 'language switch -> /es/');
  await page.close();
  // beacon: sends only pv with /inst path when not automated
  const ctx = await browser.newContext(); const page2 = await ctx.newPage(); const sent = [];
  await page2.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); });
  await page2.route('https://rodrix-kits-hooks.comercio-global.workers.dev/**', (rt) => { sent.push(rt.request().postData()); rt.fulfill({ status: 204 }); });
  if (!LIVE) { await page2.goto(base + '/'); await page2.waitForTimeout(500); ok(sent.some((s) => s && JSON.parse(s).e === 'pv' && JSON.parse(s).p === '/inst/'), `beacon pv sent with /inst/ path (${sent.length} event)`); }
  const ctx3 = await browser.newContext(); const p3 = await ctx3.newPage(); const sent3 = [];
  await p3.route('https://rodrix-kits-hooks.comercio-global.workers.dev/**', (rt) => { sent3.push(1); rt.fulfill({ status: 204 }); });
  await p3.goto(base + '/'); await p3.waitForTimeout(400); ok(sent3.length === 0, 'beacon skipped for automated browsers (webdriver)');
} finally { await browser.close(); server?.close(); }

// --- external links (store, checkouts, Whop/Gumroad pages)
if (EXT) {
  const urls = new Set(); for (const [, t] of all.filter(([f]) => f.endsWith('.html'))) for (const m of t.matchAll(/href="(https:\/\/[^"]+)"/g)) urls.add(m[1].replace(/&amp;/g, '&'));
  for (const u of urls) {
    if (!LIVE && u.startsWith(SITE + '/') && !u.startsWith(SITE + '/rodrix-agent-kits/')) continue; // own pages are only reachable after deploy: use --live
    let s = 0; for (let i = 0; i < 3 && s !== 200; i++) { try { s = (await fetch(u, { redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36' }, signal: AbortSignal.timeout(20000) })).status; } catch { s = 0; } }
    ok(s === 200, `external ${s} ${u}`);
  }
}
// --- Vektor brand guard: no non-technical "rodrix" leaks in docs HTML, llms.txt or site.webmanifest
{
  const ALLOW = [
    /https?:\/\/rodrix91\.github\.io/gi,
    /\/rodrix-agent-kits\b/gi,
    /https?:\/\/github\.com\/rodrix91/gi,
    /https?:\/\/rodrix91\.gumroad\.com/gi,
    /rodrixlabs@mail\.grokbot\.com/gi,
    /https?:\/\/rodrix-kits-hooks\.comercio-global\.workers\.dev/gi,
    /https?:\/\/whop\.com\/rodrixagentkits/gi,
  ];
  const stripAllowed = (txt) => ALLOW.reduce((acc, re) => acc.replace(re, ''), txt);
  const targets = [...htmls, 'docs/llms.txt', 'docs/llms-full.txt', 'docs/site.webmanifest'];
  const leaks = [];
  for (const f of targets) {
    const cleaned = stripAllowed(readFileSync(f, 'utf8'));
    const m = cleaned.match(/.{0,30}rodrix.{0,30}/i);
    if (m) leaks.push(`${f}: ${m[0]}`);
  }
  ok(leaks.length === 0, `brand guard: 0 non-technical "rodrix" leaks across ${targets.length} public files${leaks.length ? ' — ' + leaks.join(' | ') : ''}`);
  ok(readFileSync('docs/index.html', 'utf8').includes('Vektor Agent Kits') && readFileSync('docs/es/index.html', 'utf8').includes('Vektor Agent Kits'), 'brand guard: Vektor Agent Kits visible on EN and ES home');
  ok(existsSync('docs/site.webmanifest') && JSON.parse(readFileSync('docs/site.webmanifest', 'utf8')).name === 'Vektor Agent Kits', 'site.webmanifest has Vektor Agent Kits name');
}

// --- sales upgrade checks (SAC-14 scope): order, cost copy, UTM, hreflang, JSON-LD, footer, llms, rel, contrast
{
  const { STORE_LIBRARY } = await import('../src/content.mjs');
  const { withUtm } = await import('../src/utm.mjs');
  const unesc = (u) => u.replace(/&amp;/g, '&');
  for (const [f, lang] of [['docs/index.html', 'en'], ['docs/es/index.html', 'es']]) {
    const h = readFileSync(f, 'utf8');
    const pos = (id) => h.indexOf(`id="${id}"`);
    ok(pos('products') > 0 && pos('library') > pos('products') && pos('team') > pos('library') && pos('team') > pos('products'), `products + library above team (${lang})`);
    const nav = h.slice(h.indexOf('<nav'), h.indexOf('</nav>'));
    ok(nav.indexOf('#products') < nav.indexOf('#team') && nav.includes('#library'), `nav lists products + library before team (${lang})`);
    const cost = lang === 'es'
      ? ['Horas perdidas reexplicando el stack', 'Fugas de .env', 'Errores de RLS de Supabase en producción', 'Tokens desperdiciados']
      : ['Hours lost re-explaining the stack', '.env leaks', 'Supabase RLS mistakes in production', 'Wasted tokens'];
    ok(h.includes('class="cost"') && cost.every((c) => h.includes(c)), `cost-of-skipping copy present (${lang})`);
    ok(h.indexOf('class="cost"') > pos('products') && h.indexOf('class="cost"') < pos('library'), `cost block sits in products (${lang})`);
  }
  // UTM helper unit checks
  const u = new URL(withUtm('https://whop.com/checkout/ch_X/', { medium: 'Products', campaign: 'kit-club', content: 'card buy' }));
  ok(u.searchParams.get('utm_source') === 'vektor-main' && u.searchParams.get('utm_medium') === 'products' && u.searchParams.get('utm_campaign') === 'kit-club' && u.searchParams.get('utm_content') === 'card-buy', 'withUtm sets the 4 standardized params');
  ok(withUtm('https://rodrix91.github.io/rodrix-agent-kits/', { medium: 'a', campaign: 'b', content: 'c' }) === 'https://rodrix91.github.io/rodrix-agent-kits/', 'withUtm leaves non-checkout links unchanged');
  let threw = false; try { withUtm('https://whop.com/x', { medium: 'a' }); } catch { threw = true; }
  ok(threw, 'withUtm refuses a checkout link missing medium/campaign/content');
  ok(/from '\.\/utm\.mjs'/.test(readFileSync('src/build.mjs', 'utf8')), 'build uses the single UTM helper');
  const offers = new Set(PRODUCTS.flatMap((p) => [p.checkout]));
  for (const f of htmls) {
    const t = readFileSync(f, 'utf8');
    const checkout = [...t.matchAll(/<a\b[^>]*href="(https:\/\/(?:[a-z0-9-]+\.)?(?:whop\.com|gumroad\.com)[^"]*)"[^>]*>/gi)];
    for (const m of checkout) {
      const q = new URL(unesc(m[1])).searchParams;
      const good = q.get('utm_source') === 'vektor-main' && q.get('utm_medium') && offers.has(q.get('utm_campaign')) && q.get('utm_content');
      ok(good, `UTM on checkout link ${m[1]} in ${f}`);
      ok(/rel="[^"]*noopener[^"]*"/.test(m[0]) && /rel="[^"]*noreferrer[^"]*"/.test(m[0]), `rel noopener noreferrer on ${m[1]} in ${f}`);
    }
    for (const m of t.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]+)"[^>]*>/g)) {
      const host = new URL(unesc(m[1])).hostname;
      if (host === 'rodrix91.github.io') continue;
      const rel = (m[0].match(/rel="([^"]*)"/) || [])[1] || '';
      ok(/\bnoopener\b/.test(rel) && /\bnoreferrer\b/.test(rel), `external link rel noopener noreferrer: ${m[1]} in ${f}`);
    }
    const disc = f.includes('/es/') ? 'Vektor Agent Kits es independiente y no está afiliado ni respaldado por Anthropic, Cursor, OpenAI, n8n ni Supabase.' : 'Vektor Agent Kits is independent and not affiliated with or endorsed by Anthropic, Cursor, OpenAI, n8n or Supabase.';
    ok(t.includes(`<p class="disclaimer">${disc}</p>`), `footer trademark disclaimer (${f.includes('/es/') ? 'es' : 'en'}): ${f}`);
  }
  for (const f of ['docs/imprint/index.html', 'docs/es/imprint/index.html']) ok(/Rodrigo Pantoja/.test(readFileSync(f, 'utf8')), `imprint keeps Rodrigo Pantoja as legal owner: ${f}`);

  // hreflang reciprocal + clean canonicals on every indexable page
  const pagesMap = { '/': 'docs/index.html', '/es/': 'docs/es/index.html', '/privacy/': 'docs/privacy/index.html', '/es/privacy/': 'docs/es/privacy/index.html', '/imprint/': 'docs/imprint/index.html', '/es/imprint/': 'docs/es/imprint/index.html' };
  const fileOf = (url) => pagesMap[url.replace(SITE, '')];
  for (const [path, f] of Object.entries(pagesMap)) {
    const t = readFileSync(f, 'utf8');
    const canon = (t.match(/<link rel="canonical" href="([^"]+)">/) || [])[1];
    ok(canon === SITE + path && !/[?#]/.test(canon), `clean canonical ${path}`);
    const alts = Object.fromEntries([...t.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => [m[1], m[2]]));
    const en = path.startsWith('/es/') ? path.replace('/es/', '/') : path;
    const es = path.startsWith('/es/') ? path : '/es' + path;
    ok(alts.en === SITE + en && alts.es === SITE + es && alts['x-default'] === SITE + en && Object.keys(alts).length === 3, `hreflang en/es/x-default ${path}`);
    for (const h of ['en', 'es']) {
      const other = readFileSync(fileOf(alts[h]), 'utf8');
      const back = Object.fromEntries([...other.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => [m[1], m[2]]));
      ok(back.en === alts.en && back.es === alts.es && back['x-default'] === alts['x-default'], `hreflang reciprocal ${path} <-> ${h}`);
    }
    ok((t.match(/<link rel="canonical"/g) || []).length === 1, `single canonical ${path}`);
  }
  // JSON-LD Organization + Product/Offer USD
  for (const [f, lang] of [['docs/index.html', 'en'], ['docs/es/index.html', 'es']]) {
    const h = readFileSync(f, 'utf8');
    const ld = [...h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    ok(ld.some((x) => x['@type'] === 'Organization' && x.name === 'Vektor Agent Kits'), `JSON-LD Organization (${lang})`);
    const list = ld.find((x) => x['@type'] === 'ItemList');
    const prods = list ? list.itemListElement.map((e) => e.item) : [];
    const paid = prods.filter((p) => p.offers.price !== '0');
    const want = { hygiene: '12', fullstack: '19', skills: '12', n8n: '15', bundle: '29', club: '7' };
    ok(paid.length === 6 && PRODUCTS.every((p) => paid.some((x) => x['@id'] === `${SITE}/#offer-${p.checkout}` && x.offers.price === want[p.id] && x.offers.priceCurrency === 'USD' && x.offers.url === p.buy)), `JSON-LD Product/Offer USD for 6 paid offers (${lang})`);
    const club = paid.find((x) => x['@id'] === `${SITE}/#offer-kit-club`);
    ok(club && club.offers.priceSpecification?.billingDuration === 'P1M', `JSON-LD Kit Club monthly price spec (${lang})`);
    ok(prods.filter((p) => p.offers.price === '0' && p.offers.priceCurrency === 'USD').length === 9 && STORE_LIBRARY.freeKits.length === 9, `JSON-LD 9 free kits at USD 0 (${lang})`);
  }
  // llms files in build
  for (const f of ['docs/llms.txt', 'docs/llms-full.txt']) {
    ok(existsSync(f), `${f} exists`);
    const t = existsSync(f) ? readFileSync(f, 'utf8') : '';
    ok(STORE_LIBRARY.freeKits.every(([slug]) => t.includes(`${STORE}kits/${slug}/`)), `${f} lists the 9 free kits`);
    for (const p of PRODUCTS) ok(t.includes(p.buy) && t.includes(p.price), `${f} lists ${p.id} ${p.price} + checkout`);
    ok(t.includes(PRODUCTS.find((p) => p.id === 'club').alt), `${f} lists Kit Club Whop checkout`);
    ok(/All-Access Bundle: \$29 one-time/.test(t) && /Kit Club: \$7\/month/.test(t), `${f} All-Access $29 + Kit Club $7/month`);
  }
  // contrast: secondary text tokens vs backgrounds, WCAG AA >= 4.5
  const cssT = readFileSync('src/style.css', 'utf8');
  const lum = (hex) => { const c = hex.match(/../g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const tok = (block, name) => (block.match(new RegExp(name + ':#([0-9A-Fa-f]{6})')) || [])[1];
  const dark = cssT.slice(cssT.indexOf('[data-theme=dark]'), cssT.indexOf('[data-theme=light]'));
  const light = cssT.slice(cssT.indexOf('[data-theme=light]'));
  for (const [name, block, bgs] of [['dark', dark, ['--bg', '--panel', '--bg-2']], ['light', light, ['--bg', '--panel', '--bg-2']]]) for (const fg of ['--fg-2', '--fg-3']) for (const bg of bgs) {
    const ratio = cr(tok(block, fg), tok(block, bg));
    ok(ratio >= 4.5, `contrast ${name} ${fg} on ${bg} = ${ratio.toFixed(2)} (>= 4.5)`);
  }
  ok(tok(dark, '--fg-3').toUpperCase() === '9AA9BC', 'dark secondary text raised to #9AA9BC');
  ok(/table\{display:block;max-width:100%;overflow-x:auto/.test(cssT) && /pre\{overflow-x:auto/.test(cssT), 'tables and code blocks scroll on mobile');
}
console.log(fails ? `\n${fails} FAILED` : '\nAll checks passed'); process.exit(fails ? 1 : 0);
