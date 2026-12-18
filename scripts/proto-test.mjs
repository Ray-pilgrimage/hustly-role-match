// Clicks through all 10 prototype screens at desktop and mobile, dark and light.
// Fails on any console error / page error or horizontal overflow. Screenshots -> app/shots/.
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
    const shot = async name => { await page.screenshot({ path: path.join(OUT, `${tag}-${name}.png`), fullPage: FULL }); };
    const click = async sel => { await page.locator(sel).first().click(); await page.waitForTimeout(80); };
    const step = async n => { await click(`#steps [data-go="${n}"]`); await page.waitForTimeout(120); };

    // 1. profile: parse the sample (offline -> pre-run)
    await shot('01a');
    await click('[data-act="parse"]');
    await page.waitForSelector('#res-h');
    await page.locator('#res-h').scrollIntoViewIfNeeded();
    await overflow(1); await shot('01b');
    // 2. for you
    await click('.result-foot [data-go="2"]');
    await overflow(2); await shot('02');
    await click('details.inel summary'); await overflow('2-details');
    // 3. contest page
    await click('.rm [data-go="3"]');
    await overflow(3); await shot('03');
    // 4. suggestions, both tabs
    await click('.needs-foot [data-go="4"]');
    await overflow(4); await shot('04a');
    await click('[data-act="tab"][data-tab="teams"]'); await overflow('4-teams'); await shot('04b');
    await click('[data-act="tab"][data-tab="people"]');
    // 5. invites
    await click('.next [data-go="5"]');
    await overflow(5); await shot('05a');
    await click('[data-act="send"]'); await shot('05b');
    // 6. invitee
    await click('aside [data-go="6"]');
    await overflow(6); await shot('06');
    await click('[data-act="accept"]');
    // 7. team
    await click('aside [data-go="7"]');
    await click('[data-act="task"][data-id="k0"]');
    await overflow(7); await shot('07a');
    await click('[data-act="apply"]'); await shot('07b');
    // 8. after
    await click('.next [data-go="8"]');
    await click('[data-act="keep"]');
    await overflow(8); await shot('08');
    // 9. organiser
    await click('.next [data-go="9"]');
    await overflow('9-empty'); await shot('09a');
    await click('[data-act="readbtc"]');
    await page.waitForSelector('.flags');
    await overflow(9); await shot('09b');
    await click('[data-act="fixflag"]');
    await click('[data-act="btc"][data-k="art"]');
    await click('[data-act="readbtc"]');
    await page.waitForSelector('.flags');
    await overflow('9-art'); await shot('09c');
    // 10. dashboard
    await step(10);
    await click('[data-act="push"]');
    await overflow(10); await shot('10');

    // custom input -> keyword fallback must label itself and keep quotes verbatim
    await step(1);
    await page.fill('#paste', 'Trần Văn A, sinh viên năm 2 Đại học Bách khoa. Lập trình web bằng React cho CLB. Phân tích dữ liệu khảo sát bằng SQL.');
    await click('[data-act="parse"]');
    await page.waitForSelector('#res-h');
    const fb = await page.locator('.result .ai').first().textContent();
    if (!/dự phòng/.test(fb)) problems.push(`[${tag}] fallback label missing: ${fb}`);
    // XSS: injected markup must stay text
    await page.fill('#paste', '<img src=x onerror="window.__x=1">Lập trình React <b>x</b>');
    await click('[data-act="parse"]');
    await page.waitForSelector('#res-h');
    if (await page.evaluate(() => window.__x)) problems.push(`[${tag}] XSS executed`);
    await step(3); await overflow('3-custom');
    await step(4); await overflow('4-custom');
    await step(5); await overflow('5-custom');

    // every step button is >= 44px tall on mobile? (bar buttons are 36; content buttons checked)
    const small = await page.evaluate(() => [...document.querySelectorAll('#app button, #app input[type=checkbox]')].filter(b => { const r = b.getBoundingClientRect(); return r.height && r.height < 40 && !b.matches('.check input'); }).map(b => b.textContent.trim().slice(0, 30)));
    if (small.length) problems.push(`[${tag}] small targets: ${small.join(', ')}`);
    await ctx.close();
  }
}
await browser.close();
if (problems.length) { console.log('FAIL\n' + problems.join('\n')); process.exit(1); }
console.log('PASS: 10 screens x 2 viewports x 2 themes, no console errors, no overflow. Shots in app/shots/');
