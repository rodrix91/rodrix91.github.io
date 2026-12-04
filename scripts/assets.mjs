// Generates src/og.png (1200x630) and src/logo.png (512x512) from HTML with the site's own fonts. Needs: npx playwright install chromium
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
const font = (n) => 'data:font/woff2;base64,' + readFileSync(`src/assets/fonts/${n}.woff2`).toString('base64');
const faces = `@font-face{font-family:G;src:url(${font('geist')});font-weight:100 900}@font-face{font-family:M;src:url(${font('geist-mono')});font-weight:100 900}`;
const og = `<style>${faces}*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#08090b;color:#eef0f2;font-family:G;position:relative;overflow:hidden}
.g{position:absolute;inset:0;background:radial-gradient(60% 70% at 50% 0%,rgb(198 244 50/.22),transparent 70%)}
.grid{position:absolute;inset:0;background-image:linear-gradient(#22262d 1px,transparent 1px),linear-gradient(90deg,#22262d 1px,transparent 1px);background-size:56px 56px;opacity:.5;-webkit-mask-image:radial-gradient(70% 80% at 50% 0%,#000,transparent 75%)}
.c{position:absolute;left:80px;top:70px;right:80px;bottom:70px;display:flex;flex-direction:column;justify-content:space-between}
.eb{font:500 22px M;letter-spacing:.04em;text-transform:uppercase;color:#aab1bb;display:flex;gap:14px;align-items:center}.eb i{width:12px;height:12px;border-radius:50%;background:#c6f432;box-shadow:0 0 18px #c6f432}
h1{font-size:104px;line-height:1;letter-spacing:-.05em;font-weight:650;margin:0}h1 span{color:#8a929e;display:block}
.f{display:flex;justify-content:space-between;font:500 26px M;color:#aab1bb}.f b{color:#c6f432;font-weight:500}</style>
<div class="g"></div><div class="grid"></div><div class="c"><div class="eb"><i></i>Rodrix Labs · AI Agent Kits</div><h1>Tested kits for<span>AI coding agents.</span></h1><div class="f"><span>Cursor · Claude Code · Codex · n8n</span><b>rodrix91.github.io</b></div></div>`;
const logo = `<style>body{margin:0;width:512px;height:512px}</style><img src="data:image/svg+xml;base64,${readFileSync('src/favicon.svg').toString('base64')}" width="512" height="512">`;
const b = await chromium.launch();
for (const [html, w, h, out] of [[og, 1200, 630, 'src/og.png'], [logo, 512, 512, 'src/logo.png']]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  writeFileSync(out, await p.screenshot({ type: 'png' })); await p.close();
}
await b.close(); console.log('assets ok');
