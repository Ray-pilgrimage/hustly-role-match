// Clicks through all 10 prototype screens at desktop and mobile, dark and light.
// Fails on any console error / page error, horizontal overflow or text contrast < 4.5:1 (3:1 large).
// Also checks #step-N deep links, reload persistence and empty-input messages. Screenshots -> app/shots/.
// Usage: node scripts/proto-test.mjs [--full]   (--full = full-page shots)
import { chromium } from 'playwright';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = pathToFileURL(path.join(ROOT, 'app', 'index.html')).href;
const OUT = path.join(ROOT, 'app', 'shots');
fs.mkdirSync(OUT, { recursive: true });
const FULL = process.argv.includes('--full');

const VIEWS = [
  { name: 'd', width: 1440, height: 900 },
  { name: 'm', width: 390, height: 844 },
];
const THEMES = ['dark', 'light'];
const problems = [];

const browser = await chromium.launch({ channel: 'chrome' });
for (const theme of THEMES) {
  for (const v of VIEWS) {
    const ctx = await browser.newContext({ viewport: { width: v.width, height: v.height }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const tag = `${theme}-${v.name}`;
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'assert') problems.push(`[${tag}] console ${m.type()}: ${m.text()}`); });
    page.on('pageerror', e => problems.push(`[${tag}] pageerror: ${e.message}`));
    // block every network request except Google Fonts and the file itself
    await page.route('**/*', r => {
      const u = r.request().url();
      if (u.startsWith('file:') || /fonts\.(googleapis|gstatic)\.com/.test(u)) return r.continue();
      problems.push(`[${tag}] unexpected request ${u}`); return r.abort();
    });
    await page.goto(URL);
    if (theme === 'light') await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
    await page.waitForTimeout(300);

    const overflow = async step => {
      const o = await page.evaluate(() => {
        const d = document.documentElement;
        const wide = [...document.querySelectorAll('body *')].filter(el => {
          const r = el.getBoundingClientRect();
          return r.width && r.right > d.clientWidth + 1 && getComputedStyle(el).position !== 'fixed' && !el.closest('.steps,.pnav');
        }).slice(0, 3).map(el => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} right=${Math.round(el.getBoundingClientRect().right)}`);
        return { sw: d.scrollWidth, cw: d.clientWidth, wide };
      });
      if (o.sw > o.cw || o.wide.length) problems.push(`[${tag}] step ${step} overflow sw=${o.sw} cw=${o.cw} ${o.wide.join(' | ')}`);
    };
    // text contrast against the nearest opaque background (WCAG AA)
    const contrast = async step => {
      const bad = await page.evaluate(() => {
        const rgb = s => (s.match(/[\d.]+/g) || []).map(Number);
        const lum = ([r, g, b]) => { const f = c => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
        const bgOf = el => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length && (c[3] ?? 1) > .5) return c; } return rgb(getComputedStyle(document.body).backgroundColor); };
        const out = new Set();
        for (const el of document.querySelectorAll('#app *')) {
          if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
          const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
          if (el.closest('[aria-hidden="true"],:disabled,[disabled],.av,.im')) continue;
          const cs = getComputedStyle(el); if (cs.visibility === 'hidden') continue;
          const fg = rgb(cs.color), bg = bgOf(el);
          const a = fg[3] ?? 1, mix = fg.slice(0, 3).map((c, i) => c * a + bg[i] * (1 - a));
          const [L1, L2] = [lum(mix), lum(bg)].sort((x, y) => y - x), ratio = (L1 + .05) / (L2 + .05);
          const size = parseFloat(cs.fontSize), large = size >= 24 || (size >= 18.6 && +cs.fontWeight >= 700);
          if (ratio < (large ? 3 : 4.5)) out.add(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} "${el.textContent.trim().slice(0, 24)}" ${ratio.toFixed(2)}`);
        }
        return [...out].slice(0, 6);
      });
      if (bad.length) problems.push(`[${tag}] step ${step} contrast: ${bad.join(' | ')}`);
    };
    // at desktop width every step button must be fully visible (video recorder needs the whole bar)
    const barFits = async step => {
      if (v.width < 1000) return;
      const cut = await page.evaluate(() => { const b = document.querySelector('.steps').getBoundingClientRect(); return [...document.querySelectorAll('.steps button')].filter(x => { const r = x.getBoundingClientRect(); return r.left < b.left - 1 || r.right > b.right + 1; }).map(x => x.textContent); });
      if (cut.length) problems.push(`[${tag}] step ${step} bar cut: ${cut.join(', ')}`);
    };
    const shot = async name => { await page.screenshot({ path: path.join(OUT, `${tag}-${name}.png`), fullPage: FULL }); };
    const click = async sel => { await page.locator(sel).first().click(); await page.waitForTimeout(80); };
    const step = async n => { await click(`#steps [data-go="${n}"]`); await page.waitForTimeout(120); };

    // 1. profile: parse the sample (offline -> pre-run)
    await shot('01a');
    await click('[data-act="parse"]');
    await page.waitForSelector('#res-h');
    await page.locator('#res-h').scrollIntoViewIfNeeded();
    await overflow(1); await contrast(1); await barFits(1); await shot('01b');
    if (!await page.locator('details.proof').count()) problems.push(`[${tag}] proof box missing on step 1`);
    // 2. for you
    await click('.result-foot [data-go="2"]');
    await overflow(2); await contrast(2); await shot('02');
    await click('details.inel summary'); await overflow('2-details');
    // 3. contest page
    await click('.rm [data-go="3"]');
    await overflow(3); await contrast(3); await shot('03');
    await click('details.proof summary'); await overflow('3-proof'); await contrast('3-proof'); await shot('03p'); await click('details.proof summary');
    // 4. suggestions, both tabs
    await click('.needs-foot [data-go="4"]');
    await overflow(4); await contrast(4); await shot('04a');
    await click('[data-act="tab"][data-tab="teams"]'); await overflow('4-teams'); await shot('04b');
    await click('[data-act="tab"][data-tab="people"]');
    // 5. invites
    await click('.next [data-go="5"]');
    await overflow(5); await contrast(5); await shot('05a');
    await click('[data-act="send"]'); await shot('05b');
    // reload keeps step and state (sessionStorage)
    await page.reload(); if (theme === 'light') await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
    await page.waitForTimeout(200);
    if (!/#step-5$/.test(page.url()) || !await page.locator('aside [data-go="6"]').count()) problems.push(`[${tag}] reload lost state: ${page.url()}`);
    // 6. invitee
    await click('aside [data-go="6"]');
    await overflow(6); await contrast(6); await shot('06');
    await click('[data-act="accept"]');
    // 7. team
    await click('aside [data-go="7"]');
    await click('[data-act="task"][data-id="k0"]');
    await overflow(7); await contrast(7); await shot('07a');
    await click('[data-act="apply"]'); await shot('07b');
    if (await page.locator('.g-team .p-dimt', { hasText: 'Registered' }).count()) problems.push(`[${tag}] registered after only opening the form`);
    await click('[data-act="submitted"]');
    // 8. after
    await click('.next [data-go="8"]');
    await click('[data-act="keep"]');
    await overflow(8); await contrast(8); await shot('08');
    // 9. organiser
    await click('.next [data-go="9"]');
    await overflow('9-empty'); await shot('09a');
    await click('[data-act="readbtc"]');
    await page.waitForSelector('.flags');
    await overflow(9); await contrast(9); await shot('09b');
    await click('[data-act="fixflag"]');
    await click('[data-act="btc"][data-k="art"]');
    await click('[data-act="readbtc"]');
    await page.waitForSelector('.flags');
    await overflow('9-art'); await shot('09c');
    await page.fill('#btc-text', ''); await click('[data-act="readbtc"]');
    if (!await page.locator('.err').count()) problems.push(`[${tag}] no message for empty rules`);
    await page.fill('#btc-text', 'x'); await click('[data-act="btc"][data-k="mit"]');
    // 10. dashboard
    await step(10);
    await click('[data-act="push"]');
    await overflow(10); await contrast(10); await barFits(10); await shot('10');

    // empty input -> inline message, not silence
    await step(1);
    await page.fill('#paste', ''); await click('[data-act="parse"]');
    if (!await page.locator('.err').count()) problems.push(`[${tag}] no message for empty CV`);
    // custom input -> keyword fallback must label itself and keep quotes verbatim
    await page.fill('#paste', 'Trần Văn A, sinh viên năm 2 Đại học Bách khoa. Lập trình web bằng React cho CLB. Phân tích dữ liệu khảo sát bằng SQL.');
    await click('[data-act="parse"]');
    await page.waitForSelector('#res-h');
    const fb = await page.locator('.result .ai').first().textContent();
    if (!/dò từ khóa/.test(fb)) problems.push(`[${tag}] fallback label missing: ${fb}`);
    // XSS: injected markup must stay text
    await page.fill('#paste', '<img src=x onerror="window.__x=1">Lập trình React <b>x</b>');
    await click('[data-act="parse"]');
    await page.waitForSelector('#res-h');
    if (await page.evaluate(() => window.__x)) problems.push(`[${tag}] XSS executed`);
    await step(3); await overflow('3-custom');
    await step(5); if (!await page.locator('[data-act="send"]').count()) problems.push(`[${tag}] stale invites after new paste`);
    await step(4); await overflow('4-custom');
    await step(5); await overflow('5-custom');

    // every step button is >= 44px tall on mobile? (bar buttons are 36; content buttons checked)
    const small = await page.evaluate(() => [...document.querySelectorAll('#app button, #app input[type=checkbox]')].filter(b => { const r = b.getBoundingClientRect(); return r.height && r.height < 40 && !b.matches('.check input'); }).map(b => b.textContent.trim().slice(0, 30)));
    if (small.length) problems.push(`[${tag}] small targets: ${small.join(', ')}`);
    // #step-N deep links in a fresh tab fill earlier steps with the sample state
    for (const [n, sel] of [[3, '.needs'], [6, '.reasons li'], [7, '.check'], [10, '.kpi']]) {
      const p2 = await ctx.newPage();
      p2.on('pageerror', e => problems.push(`[${tag}] #step-${n} pageerror: ${e.message}`));
      p2.on('console', m => { if (m.type() === 'error') problems.push(`[${tag}] #step-${n} console: ${m.text()}`); });
      await p2.goto(URL + '#step-' + n); await p2.waitForTimeout(250);
      if (!await p2.locator(sel).count()) problems.push(`[${tag}] #step-${n} did not render ${sel}`);
      if (n === 7 && await p2.locator('.g-team .mem').count() < 3) problems.push(`[${tag}] #step-7 team not filled`);
      await p2.close();
    }
    await ctx.close();
  }
}
await browser.close();
if (problems.length) { console.log('FAIL\n' + problems.join('\n')); process.exit(1); }
console.log('PASS: 10 screens x 2 viewports x 2 themes: no console errors, overflow or contrast failures; deep links, reload and empty input OK. Shots in app/shots/');
