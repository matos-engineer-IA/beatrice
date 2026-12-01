const assert = require('node:assert/strict');
const { access, mkdir, writeFile } = require('node:fs/promises');
const { join, resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function audit() {
  const directory = resolve(process.argv[2] || '/tmp/beatrice-creative');
  const output = resolve(process.argv[3] || join('audit-results', 'creative-' + Date.now()));
  await mkdir(output, { recursive: true });
  const report = [];
  let browser;
  try {
    browser = await chromium.launch();
    const core = await access(join(directory, 'nero', 'index.html')).then(() => true, () => false);
    const cases = ['nero', 'energia-solar', 'arquitetura', ...(core ? ['automotivo', 'desconhecido'] : [])];
    for (const name of cases) {
      for (const [width, height] of [[1440, 900], [768, 1024], [390, 844]]) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
        const result = { name, width, height, errors: [] };
        report.push(result);
        page.on('pageerror', error => result.errors.push(error.message));
        page.on('console', message => {
          if (message.type() === 'error') result.errors.push(message.text());
        });
        try {
          await page.goto(pathToFileURL(core ? join(directory, name, 'index.html') : join(directory, name + '.html')).href);
          await page.evaluate(async () => {
            await document.fonts.ready;
            await Promise.all([...document.images].map(image => image.decode()));
          });
          const layout = await page.evaluate(() => ({
            overflow: document.documentElement.scrollWidth - innerWidth,
            brokenLinks: [...document.links].filter(link => link.getAttribute('href').startsWith('#') && !document.getElementById(link.hash.slice(1)))
              .map(link => link.getAttribute('href')),
          }));
          const prefix = join(output, `${name}-${width}`);
          await page.screenshot({ path: prefix + '-dobra.png' });
          await page.screenshot({ path: prefix + '-pagina.png', fullPage: true });
          assert(layout.overflow <= 1, `Overflow ${layout.overflow}px`);
          assert.deepEqual(layout.brokenLinks, []);
          await page.locator('.hero .button').click();
          assert(new URL(page.url()).hash, 'A ação principal não navegou até a seção');
          if (name === 'energia-solar') {
            await page.locator('details summary').first().click();
            assert.equal(await page.locator('details[open]').count(), 1);
          }
          if (core) {
            await page.getByRole('link', { name: 'Explorar ofertas em outra página' }).click();
            await page.waitForURL('**/ofertas.html');
            assert(await page.getByRole('heading', { name: 'Ofertas informadas' }).isVisible());
            assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
            await page.screenshot({ path: prefix + '-ofertas.png', fullPage: true });
            await page.getByRole('link', { name: 'Início' }).click();
            await page.waitForURL('**/index.html');
          }
          assert.deepEqual(result.errors, []);
          result.layout = layout;
          result.passed = true;
        } catch (error) {
          result.failure = error.message;
          process.exitCode = 1;
        } finally {
          await page.close();
        }
      }
    }
  } catch (error) {
    report.push({ failure: error.message });
    process.exitCode = 1;
  } finally {
    await browser?.close();
    await writeFile(join(output, 'resultado.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(output);
  }
}

audit().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
