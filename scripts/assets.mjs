// Regenerates src/og.png (1200x630), src/logo.png (512x512), src/icon-192.png (192x192), src/apple-touch-icon.png (180x180) using Chromium + self-hosted fonts.
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const font = (f) => 'data:font/woff2;base64,' + readFileSync(`src/assets/fonts/${f}.woff2`).toString('base64');
const faces = `@font-face{font-family:SG;src:url(${font('space-grotesk')});font-weight:300 700}@font-face{font-family:I;src:url(${font('inter')});font-weight:100 900}@font-face{font-family:M;src:url(${font('jetbrains-mono')});font-weight:100 800}`;
const og = `<style>${faces}*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#0B0F14;color:#F4F7FA;font-family:SG;position:relative;overflow:hidden}
.g{position:absolute;inset:0;background:radial-gradient(60% 70% at 50% 0%,rgb(0 209 255/.20),transparent 70%)}
.grid{position:absolute;inset:0;background-image:linear-gradient(#1F2A37 1px,transparent 1px),linear-gradient(90deg,#1F2A37 1px,transparent 1px);background-size:56px 56px;opacity:.65;-webkit-mask-image:radial-gradient(70% 80% at 50% 0%,#000,transparent 75%)}
.c{position:absolute;left:80px;top:70px;right:80px;bottom:70px;display:flex;flex-direction:column;justify-content:space-between}
.eb{font:500 22px M;letter-spacing:.04em;text-transform:uppercase;color:#B4C0CE;display:flex;gap:14px;align-items:center}.eb i{width:12px;height:12px;border-radius:50%;background:#00D1FF;box-shadow:0 0 18px #00D1FF}
h1{font-size:100px;line-height:1;letter-spacing:-.04em;font-weight:700;margin:0}h1 span{color:#8A99AD;display:block}
.f{display:flex;justify-content:space-between;font:500 24px M;color:#B4C0CE}.f b{color:#00D1FF;font-weight:500}</style>
<div class="g"></div><div class="grid"></div><div class="c"><div class="eb"><i></i>Vektor Agent Kits</div><h1>Tested kits for<span>AI coding agents.</span></h1><div class="f"><span>Cursor · Claude Code · Codex · n8n</span><b>EN / ES · $0–$29</b></div></div>`;
const favB64 = readFileSync('src/favicon.svg').toString('base64');
const iconHtml = (sz) => `<style>body{margin:0;width:${sz}px;height:${sz}px}</style><img src="data:image/svg+xml;base64,${favB64}" width="${sz}" height="${sz}">`;
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || (existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined) });
for (const [html, w, h, out] of [
  [og, 1200, 630, 'src/og.png'],
  [iconHtml(512), 512, 512, 'src/logo.png'],
  [iconHtml(192), 192, 192, 'src/icon-192.png'],
  [iconHtml(180), 180, 180, 'src/apple-touch-icon.png'],
]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  writeFileSync(out, await p.screenshot({ type: 'png' })); await p.close();
}
await b.close(); console.log('assets ok');
