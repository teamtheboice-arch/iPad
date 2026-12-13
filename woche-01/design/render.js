// Rendert jedes Visual aus registry.json in exakter Größe mit Playwright.
// Aufruf: node render.js [filter]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const root = __dirname;
  const reg = JSON.parse(fs.readFileSync(path.join(root, 'registry.json')));
  const filter = process.argv[2] || '';
  const browser = await chromium.launch();
  for (const v of reg) {
    const id = `${v.slot}/${v.name}`;
    if (filter && !id.includes(filter)) continue;
    const page = await browser.newPage({ viewport: { width: v.W, height: v.H }, deviceScaleFactor: 1 });
    await page.goto('file://' + path.join(root, v.slot, v.name + '.html'));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    const outDir = path.join(root, '..', 'export', v.slot);
    fs.mkdirSync(outDir, { recursive: true });
    await page.screenshot({ path: path.join(outDir, v.name + '.png'), omitBackground: !!v.transparent });
    await page.close();
    console.log('rendered', id);
  }
  await browser.close();
})();
