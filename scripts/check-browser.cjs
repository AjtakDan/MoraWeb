const assert = require('node:assert/strict');
const path = require('node:path');
const http = require('node:http');
const fs = require('node:fs/promises');
const { chromium } = require('playwright-core');
const root = process.cwd();
const build = path.join(root, 'moraweb/dist');
const artifacts = path.resolve(process.env.MORAWEB_SCREENSHOTS || 'test-results/screenshots');
const mime = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.woff2':'font/woff2', '.webp':'image/webp', '.svg':'image/svg+xml', '.jpg':'image/jpeg', '.ico':'image/x-icon' };
async function ready(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].filter(img => img.getClientRects().length).map(img => {
      img.loading = 'eager';
      return img.decode();
    }));
  });
}
async function main() {
  const origin = 'https://moraweb-preview.example';
  const home = origin + '/MoraWeb/';
  const chrome = await chromium.launch({channel:'chrome',headless:true});
  try {
    await fs.mkdir(artifacts, { recursive: true });
    const issues = [];
    const page = await chrome.newPage({reducedMotion:'reduce'});
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin || !url.pathname.startsWith('/MoraWeb/')) return route.abort();
      const name = decodeURIComponent(url.pathname.slice('/MoraWeb/'.length));
      const local = path.join(build, name, url.pathname.endsWith('/') ? 'index.html' : '');
      try { await route.fulfill({ contentType:mime[path.extname(local)], body:await fs.readFile(local) }); }
      catch { await route.fulfill({ status:404 }); }
    });
    page.setDefaultTimeout(4500);
    page.on('pageerror', e => issues.push(e.message));
    page.on('response', r => { if (!r.ok()) issues.push(r.status() + ' ' + r.url()); });
    page.on('request', r => { if (!r.url().startsWith(origin) || r.method() !== 'GET') issues.push(r.method() + ' ' + r.url()); });
    const demos = ['tichy-strih', 'lume-basso', 'letokres', 'protitah'];
    for (const width of [1440, 768, 390, 320]) {
      await page.setViewportSize({width,height:900});
      for (const site of ['moraweb', ...demos]) {
        await page.goto(home);
        if (site !== 'moraweb') await page.locator('#' + site + ' a.link').click();
        await ready(page);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, site + ' overflows at ' + width);
        const invalid = await page.locator('a[href^="#"]').evaluateAll(anchors => anchors.map(a => a.hash.slice(1)).filter(id => id && !document.getElementById(id)));
        assert.deepEqual(invalid, [], site + ' fragments');
        if (width === 1440) {
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({path:path.join(artifacts, site + '.jpg'), type:'jpeg', quality:87});
        }
        if (site !== 'moraweb') {
          await page.locator('[data-portfolio-return]').click();
          assert.equal(page.url(), home + '#' + site);
        }
      }
    }
    await page.goto(home);
    await page.locator('#menu').click();
    assert.equal(await page.locator('#menu').getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#menu').getAttribute('aria-expanded'), 'false');
    await page.locator('#tichy-strih button[data-mode="desktop"]').click();
    assert.equal(await page.locator('#tichy-strih [data-shot="desktop"]').isVisible(), true);
    assert.equal(await page.locator('form').count(), 0);

    await page.goto(home + 'ukazky/tichy-strih/');
    await page.getByRole('button', {name:/^Vybrat:/}).first().click();
    await page.getByRole('button', {name:'Potvrdit výběr'}).click();
    assert.equal(await page.locator('#booking-confirmation').isVisible(), true);

    await page.goto(home + 'ukazky/lume-basso/');
    await page.locator('.filter').nth(1).click();
    assert.equal(await page.locator('.filter').nth(1).getAttribute('aria-pressed'), 'true');
    await page.locator('main [data-booking]').first().click();
    assert.equal(await page.locator('#rezervace').isVisible(), true);

    await page.locator('#guests').selectOption('2');
    const date = page.locator('#date');
    const firstDate = new Date(await date.getAttribute('min') + 'T12:00:00Z');
    firstDate.setUTCDate(firstDate.getUTCDate() + 2);
    for (let offset = 0; offset < 7; offset++) {
      const candidate = new Date(firstDate);
      candidate.setUTCDate(candidate.getUTCDate() + offset);
      await date.fill(candidate.toISOString().slice(0, 10));
      if (await page.locator('#time option[value]:not([value=""])').count()) break;
    }
    const time = page.locator('#time option[value]:not([value=""])').first();
    await page.locator('#time').selectOption(await time.getAttribute('value'));
    await page.getByRole('button', {name:'Potvrdit ukázku'}).click();
    assert.equal(await page.locator('#booking-confirmation').isVisible(), true);

    await page.goto(home + 'ukazky/letokres/');
    await page.getByRole('button', {name:'Zobrazit návrh: Kuchyně pod oknem'}).click();
    await page.getByRole('link', {name:'Popsat podobnou zakázku'}).click();
    await page.locator('#description').fill('Ukázková vestavěná skříň do šikminy.');
    await page.getByRole('button', {name:'Zobrazit souhrn poptávky'}).click();
    assert.equal(await page.locator('#inquiry-summary').isVisible(), true);

    await page.goto(home + 'ukazky/protitah/');
    await page.locator('[data-plan="volny"] [data-choose-plan]').click();
    await page.locator('#interest').selectOption({label:'Skupinové lekce'});
    await page.getByRole('button', {name:'Zobrazit souhrn'}).click();
    assert.equal(await page.locator('#membership-summary').isVisible(), true);
    assert.deepEqual(issues, []);
    console.log('20 viewport/page checks, demo return links, navigation, four demo interactions, portfolio preview switch, asset and network checks passed.');
  } finally { await chrome.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
