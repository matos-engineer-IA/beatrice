const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');
const { chromium } = require('playwright');

const origin = process.env.TITANIUM_ORIGIN || 'http://127.0.0.1:3001';
const output = process.env.TITANIUM_AUDIT_OUTPUT || '/tmp/titanium-sculpture-audit';

async function capture(page, name) {
  await page.screenshot({ path: path.join(output, name + '.png') });
}

async function main() {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const failures = [];
    desktop.on('pageerror', error => failures.push(error.message));
    if (process.env.TITANIUM_BEFORE_ORIGIN) {
      await desktop.goto(process.env.TITANIUM_BEFORE_ORIGIN);
      await capture(desktop, 'home-before');
    }
    await desktop.goto(origin);
    const active = desktop.locator('.titanium-sculpture[data-live=true]');
    await active.waitFor({ timeout: 20000 });
    await capture(desktop, 'home-after');
    const canvas = desktop.locator('.titanium-medium canvas').first();
    const button = desktop.getByRole('button', { name: 'Dispersar partículas' });
    const before = await canvas.screenshot();
    await button.focus();
    await desktop.keyboard.press('Enter');
    const cadence = await desktop.evaluate(() => new Promise(resolve => {
      const times = [];
      function tick(now) {
        times.push(now);
        if (times.length < 24) requestAnimationFrame(tick);
        else {
          const intervals = times.slice(1).map((time, index) => time - times[index]).sort((a, b) => a - b);
          resolve({ median_ms: intervals[11], p95_ms: intervals[21] });
        }
      }
      requestAnimationFrame(tick);
    }));
    console.log('Particle frame intervals (Chromium):', cadence);
    const dispersed = await canvas.screenshot();
    assert.notDeepEqual(dispersed, before);
    await capture(desktop, 'particles');
    await desktop.getByRole('button', { name: 'Recompor escultura' }).click();
    await desktop.waitForTimeout(1050);
    assert.deepEqual(await canvas.screenshot(), before);
    await desktop.goto(origin + '/lab/liquid-reveal');
    await active.waitFor();
    await canvas.scrollIntoViewIfNeeded();
    const still = await canvas.screenshot();
    const rect = await canvas.boundingBox();
    await desktop.mouse.move(rect.x + rect.width * .3, rect.y + rect.height * .45);
    await desktop.mouse.move(rect.x + rect.width * .66, rect.y + rect.height * .55, {steps: 8});
    assert.notDeepEqual(await canvas.screenshot(), still);
    await capture(desktop, 'liquid');
    await desktop.getByRole('slider').fill('0');
    await desktop.waitForTimeout(100);
    assert.deepEqual(await canvas.screenshot(), still);
    await canvas.evaluate(element => element.getContext('webgl').getExtension('WEBGL_lose_context').loseContext());
    await desktop.locator('.titanium-sculpture[data-live=false] img').first().waitFor();
    await desktop.getByRole('button', { name: 'Ativar revelação cromática' }).click();
    const study = desktop.locator('figure[data-live=true] canvas');
    await study.waitFor();
    const originalStudy = await study.screenshot();
    const studyRect = await study.boundingBox();
    await desktop.mouse.move(studyRect.x + studyRect.width * .3, studyRect.y + studyRect.height * .45);
    await desktop.mouse.move(studyRect.x + studyRect.width * .65, studyRect.y + studyRect.height * .55, { steps: 9 });
    assert.notDeepEqual(await study.screenshot(), originalStudy);
    await capture(desktop, 'liquid-study');
    assert.deepEqual(failures, []);
    for (const [width,height] of [[1920,1080],[1024,768],[768,1024],[390,844]]) {
      const page = await browser.newPage({ viewport: { width, height } });
      await page.goto(origin);
      await page.locator('.titanium-sculpture[data-live=true]').waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      await capture(page, 'home-' + width);
      await page.close();
    }
    for (const route of ['page-flythrough', 'hyperspace-tunnel']) {
      await desktop.goto(origin + '/lab/' + route);
      await desktop.getByRole('button', { name: 'Abrir cena 3D' }).click();
      await active.waitFor();
      const original = await canvas.screenshot();
      if (route === 'page-flythrough') {
        await desktop.getByRole('button', { name: 'Passarela interna' }).click();
        await desktop.waitForTimeout(500);
      } else {
        await desktop.getByRole('button', { name: 'Iniciar deslocamento' }).click();
        await desktop.getByRole('slider').fill('1.5');
        await desktop.waitForTimeout(500);
        await desktop.getByRole('button', { name: 'Pausar deslocamento' }).click();
      }
      assert.notDeepEqual(await canvas.screenshot(), original);
      await capture(desktop, route);
      await desktop.getByRole('button', { name: 'Voltar à vista estática' }).click();
      await desktop.locator('.titanium-sculpture[data-live=false] img').first().waitFor();
    }
    for (const [route, action, slider, value] of [
      ['object-momentum', 'Aplicar impulso', 'Força', '7'],
      ['product-flip', 'Verso', 'Zoom', '3.15'],
      ['genie-scroll', 'Ativar deformação', 'Curvatura', '1'],
    ]) {
      await desktop.goto(origin + '/lab/' + route);
      if (route === 'genie-scroll') await desktop.getByRole('button', { name: action }).click();
      await active.waitFor();
      await canvas.scrollIntoViewIfNeeded();
      const rest = await canvas.screenshot();
      await desktop.getByRole('slider', { name: slider }).fill(value);
      if (route === 'genie-scroll') await desktop.getByRole('slider', { name: 'Progresso' }).fill('0.5');
      else await desktop.locator('figure[data-live=true]').getByRole('button', { name: action }).click();
      await desktop.waitForTimeout(480);
      assert.notDeepEqual(await canvas.screenshot(), rest);
      await capture(desktop, route);
    }
    await desktop.goto(origin + '/lab/product-flip');
    const views = desktop.getByRole('region', { name: 'Vistas estáticas do produto' });
    await views.getByRole('button', { name: 'Lateral' }).click();
    await views.getByRole('img', { name: 'Lateral da escultura de titânio' }).waitFor();
    await desktop.goto(origin + '/lab/cylinder-carousel');
    const gallery = desktop.getByRole('region', { name: 'Galeria de estudos conceituais' });
    await gallery.getByRole('button', { name: 'Próximo' }).focus();
    await desktop.keyboard.press('ArrowRight');
    await gallery.getByRole('heading', { name: 'Nero' }).waitFor();
    await gallery.locator('.cylinder-rotor').evaluate(element => Promise.allSettled(element.getAnimations().map(item => item.finished)));
    await capture(desktop, 'cylinder-carousel');
    assert.deepEqual(failures, []);
    await desktop.goto(origin + '/lab/clip-path-reveal');
    const mask = desktop.locator('.ti-reveal');
    await desktop.getByRole('combobox').selectOption('split');
    await desktop.getByRole('button', { name: 'Reproduzir' }).click();
    await desktop.waitForFunction(() => document.querySelector('.ti-reveal').classList.contains('ti-reveal-visible'));
    assert.equal(await mask.getAttribute('data-reveal'), 'split');
    await capture(desktop, 'clip-path-reveal');
    await desktop.getByRole('button', { name: 'Restaurar padrão' }).click();
    assert.equal(await mask.getAttribute('data-reveal'), null);
    const reduced = await browser.newPage({ reducedMotion: 'reduce' });
    await reduced.goto(origin);
    assert.equal(await reduced.locator('.titanium-sculpture').getAttribute('data-live'), 'false');
    assert.equal(await reduced.getByRole('button', { name: 'Dispersar partículas' }).count(), 0);
    console.log('WebGL, keyboard, liquid intensity, context loss, reduced motion and responsive checks passed.');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
