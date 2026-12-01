const assert = require('node:assert/strict');
const { mkdir, writeFile } = require('node:fs/promises');
const { join } = require('node:path');
const { chromium } = require('playwright');

const origin = process.env.TITANIUM_ORIGIN || 'http://127.0.0.1:3000';
const output = process.env.TITANIUM_PORTFOLIO_OUTPUT || '/tmp/titanium-portfolio-audit';
const viewports = [[1920,1080],[1440,900],[1024,768],[768,1024],[390,844],[360,800]];
const studies = ['atlas','forma','essenza','vitra','noma','vortex','axiom','nero','obscura','solar'];

async function main() {
  await mkdir(output, {recursive:true});
  const browser = await chromium.launch({args:['--enable-unsafe-swiftshader']});
  const report = { origin, views: [], interactions: [], loading: {} };
  try {
    for (const [width,height] of viewports) {
      const page = await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      await page.goto(origin, {waitUntil:'networkidle'});
      await page.locator('#inicio img').evaluate(img => img.decode());
      assert.equal(await page.locator('#inicio canvas').count(),0);
      assert.equal(await page.locator('[data-study]').count(),10);
      const layout = await page.evaluate(async () => {
        const images = [...document.querySelectorAll('#inicio img, #projetos img')];
        for (const image of images) image.loading = 'eager';
        await Promise.all(images.map(image => image.decode()));
        const overflow = document.documentElement.scrollWidth>innerWidth;
        const vh = document.querySelector('#inicio').getBoundingClientRect().height;
        return {overflow,heroHeight:vh};
      });
      assert.equal(layout.overflow,false, 'Overflow em ' + width);
      assert.equal(await page.locator('#projetos canvas').count(),0);
      await page.screenshot({path:join(output,`home-${width}.png`),fullPage:true});
      await page.locator('#inicio').screenshot({path:join(output,`hero-${width}.png`)});
      report.views.push({width,height,...layout});
      await page.close();
    }

    const page = await browser.newPage({viewport:{width:1440,height:900}});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.addInitScript(() => {
      window.portfolioDraws = 0;
      const original = WebGLRenderingContext.prototype.drawArrays;
      WebGLRenderingContext.prototype.drawArrays = function (...args) {
        window.portfolioDraws++;
        return original.apply(this, args);
      };
    });
    page.on('response', reply => { if (reply.status() >= 400) errors.push(reply.status() + ' ' + reply.url()); });
    await page.goto(origin, {waitUntil:'networkidle'});
    report.loading = await page.evaluate(() => {
      const timing = performance.getEntriesByType('navigation')[0];
      return {domContentLoadedMs:Math.round(timing.domContentLoadedEventEnd),loadMs:Math.round(timing.loadEventEnd)};
    });
    for (const id of studies) {
      const article = page.locator('#projeto-' + id);
      await article.getByRole('button',{expanded:false}).click();
      assert.equal(await page.locator('#projetos button[aria-expanded=true]').count(),1);
      if (['atlas','forma','vitra','noma','vortex','axiom'].includes(id)) {
        const canvas = article.locator('[data-state=live] canvas');
        await canvas.waitFor();
        await canvas.scrollIntoViewIfNeeded();
        const start = await canvas.screenshot();
        if (id === 'atlas') await article.getByRole('button',{name:'Revelar fotografia'}).focus().then(() => page.keyboard.press('Enter'));
        if (id === 'forma') await article.getByRole('button',{name:'Pátio',exact:true}).click();
        if (id === 'vitra') await article.getByRole('button',{name:'Dispersar vidro'}).click();
        if (id === 'noma') await article.getByRole('button',{name:'Recompor ambiente'}).count().then(async count => {
          if (count) await article.getByRole('button',{name:'Recompor ambiente'}).click();
          await article.getByRole('button',{name:'Curvar a imagem'}).click();
        });
        if (id === 'vortex') await article.getByRole('button',{name:'Perfil',exact:true}).click();
        if (id === 'axiom') await article.getByRole('button',{name:'Iniciar percurso'}).click();
        await page.waitForTimeout(id === 'atlas' ? 55 : 470);
        assert.notDeepEqual(await canvas.screenshot(),start,id + ' não alterou a renderização');
        if (id === 'axiom') {
          await page.locator('#contato').scrollIntoViewIfNeeded();
          await page.waitForTimeout(180);
          const parked = await page.evaluate(() => window.portfolioDraws);
          await page.waitForTimeout(210);
          assert.equal(await page.evaluate(() => window.portfolioDraws),parked,'WebGL deveria suspender fora da janela');
          report.loading.axiomDrawsOutsideViewport = 0;
          await article.getByRole('button',{name:'Pausar percurso'}).click();
          await article.getByRole('button',{name:'Iniciar percurso'}).waitFor();
        }
        if (id === 'vitra') await article.getByRole('button',{name:'Recompor vidro'}).waitFor();
      }
      if (id === 'essenza') {
        const bottle = article.getByRole('button',{name:'Sabonete líquido'});
        const neighbor = article.getByRole('button',{name:'Loção corporal'});
        const position = await neighbor.evaluate(element => element.style.left);
        await bottle.focus();
        await page.keyboard.press('Enter');
        await page.waitForFunction(() => document.querySelector('#projeto-essenza button[data-pack="1"]').style.left !== '50%');
        assert.notEqual(await neighbor.evaluate(element=>element.style.left),position);
      }
      if (id === 'nero') {
        await article.getByRole('button',{name:'Da confeitaria',exact:true}).click();
        await article.locator('[data-mask=editorial] img').evaluate(img => img.decode());
        assert.equal(await article.getByRole('button',{name:'Da confeitaria',exact:true}).getAttribute('aria-pressed'),'true');
        await article.getByRole('button',{name:'Da brasa',exact:true}).click();
        await article.locator('[data-mask=diagonal] img').evaluate(img => img.decode());
      }
      if (id === 'obscura') {
        await article.getByRole('button',{name:'Próxima',exact:true}).focus();
        await page.keyboard.press('ArrowRight');
        await article.getByText('Camiseta Linha',{exact:true}).first().waitFor();
        assert.equal(await article.locator('[data-current=true] img').getAttribute('alt'),'Camiseta Linha');
      }
      if (id === 'solar') {
        for (let step=0; step<4; step++) await article.getByRole('button',{name:'Próxima etapa'}).click();
        const preview = article.frameLocator('iframe');
        await preview.getByText('Demonstração independente. Site conceitual, não oficial.').first().waitFor();
        const solarAnimation = await preview.locator('[data-ti-architectural]').evaluate(element=>getComputedStyle(element).animationName);
        assert.equal(solarAnimation,'titanium-architectural-reveal');
        await article.getByRole('button',{name:'Serviços',exact:true}).click();
        await preview.getByText('Ver lista de ofertas',{exact:true}).waitFor();
      }
      await article.screenshot({path:join(output,id+'.png')});
      await article.getByRole('button',{name:'Fechar demonstração'}).click();
      assert.equal(await article.locator('canvas,iframe').count(),0);
      report.interactions.push(id);
    }
    assert.deepEqual(errors,[]);

    const mobile = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    await mobile.goto(origin);
    const helmet = mobile.locator('#projeto-vortex');
    await helmet.getByRole('button',{name:'Inspecionar o capacete'}).tap();
    await helmet.getByText('Vista estática',{exact:true}).waitFor();
    await helmet.getByRole('button',{name:'Verso',exact:true}).tap();
    assert.match(await helmet.locator('img').getAttribute('src'),/vortex-back\.webp$/);
    await helmet.locator('img').evaluate(img=>img.decode());
    await helmet.screenshot({path:join(output,'vortex-mobile-static.png')});
    await mobile.close();
    const noGraphics = await browser.newPage();
    await noGraphics.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (id, ...args) {
        return String(id).startsWith('webgl') ? null : original.call(this,id,...args);
      };
    });
    await noGraphics.goto(origin);
    const passage = noGraphics.locator('#projeto-forma');
    await passage.getByRole('button',{name:'Visitar o pavilhão'}).click();
    await passage.getByText('Vista estática',{exact:true}).waitFor();
    await passage.locator('img').evaluate(img=>img.decode());
    await noGraphics.close();
    report.loading.webglFallback = true;
    console.log(JSON.stringify(report));
  } finally {
    await writeFile(join(output,'report.json'), JSON.stringify(report,null,2));
    await browser.close();
  }
}
main().catch(error=>{ console.error(error); process.exitCode=1; });
