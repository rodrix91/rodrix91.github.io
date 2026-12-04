import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { serve } from './serve.mjs';
const PAGES = ['/', '/es/', '/privacy/', '/es/privacy/', '/imprint/', '/es/imprint/'];
const server = await serve(4411);
const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', '--no-sandbox'], chromePath: process.env.CHROME_PATH });
const rows = []; let bad = 0;
try {
  for (const ff of ['mobile', 'desktop']) for (const p of PAGES) {
    const cfg = ff === 'desktop' ? { extends: 'lighthouse:default', settings: { formFactor: 'desktop', screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }, throttlingMethod: 'simulate', throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1 } } } : undefined;
    const r = await lighthouse(`http://localhost:4411${p}`, { port: chrome.port, output: 'json', logLevel: 'error' }, cfg);
    const c = r.lhr.categories; const s = ['performance', 'accessibility', 'best-practices', 'seo'].map((k) => Math.round(c[k].score * 100));
    rows.push({ ff, p, s }); console.log(ff.padEnd(8), p.padEnd(16), s.join(' '));
    if (s.some((x) => x < 100)) bad++;
  }
} finally { await chrome.kill(); server.close(); }
console.log(bad ? `${bad} page/form-factor combos below 100` : 'all 100');
