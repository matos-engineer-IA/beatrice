const assert = require('node:assert/strict');
const { mkdir, writeFile } = require('node:fs/promises');
const { join, resolve } = require('node:path');

const sizes = [[1920, 1080], [1440, 900], [1024, 768], [768, 1024], [390, 844], [360, 800]];
const sections = {
  menu: '.site-header',
  hero: '#inicio',
  manifesto: '.manifesto',
  servicos: '#servicos',
  portfolio: '#projetos',
  processo: '.process',
  beatrice: '#beatrice',
  rodape: 'footer',
  encerramento: '#contato',
};

function inspectLayout() {
  const width = document.documentElement.clientWidth;
  const clipped = [];
  const typography = [];
  const elements = document.querySelectorAll('h1, h2, h3, nav a, main p, main button, main .button, label, textarea, .caption');
  for (const element of elements) {
    if (!element.getClientRects().length) continue;
    const style = getComputedStyle(element);
    typography.push({ element: element.tagName, size: parseFloat(style.fontSize), lineHeight: style.lineHeight });
    const range = document.createRange();
    range.selectNodeContents(element);
    const rects = [...element.getClientRects(), ...range.getClientRects()];
    const clip = element.closest('#inicio, .project-art')?.getBoundingClientRect();
    if (rects.some(rect =>
      rect.left < -1 || rect.right > width + 1 ||
      (clip && (rect.left < clip.left - 1 || rect.right > clip.right + 1 ||
        rect.top < clip.top - 1 || rect.bottom > clip.bottom + 1))
    )) clipped.push(element.textContent.trim() || element.id);
  }
  return {
    overflow: document.documentElement.scrollWidth - width,
    clipped,
    typography,
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    titleAnimation: getComputedStyle(document.querySelector('.hero-copy')).animationName,
  };
}

async function waitForVisualState(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    // Allow style changes from the last interaction to schedule transitions.
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const animations = document.getAnimations().filter(animation =>
      animation.playState === 'running' &&
      Number.isFinite(animation.effect?.getComputedTiming().endTime)
    );
    await Promise.allSettled(animations.map(animation => animation.finished));
  });
}

async function testMotion(page, directory, result) {
  const cta = page.locator('#inicio .project-cta');
  for (const [name, target, moving] of [
    ['cta', cta, cta],
  ]) {
    const restingTransform = await moving.evaluate(element => getComputedStyle(element).transform);
    await target.hover();
    await waitForVisualState(page);
    assert.notEqual(
      await moving.evaluate(element => getComputedStyle(element).transform),
      restingTransform,
      `Sem resposta visual ao hover em ${name}`
    );
    await target.screenshot({ path: join(directory, `motion-${name}-hover.png`) });
    await page.mouse.move(0, 0);
    await waitForVisualState(page);
    assert.equal(await moving.evaluate(element => getComputedStyle(element).transform), restingTransform);
  }

  const menu = page.locator('#projeto-nero');
  await menu.getByRole('button', {name:'Explorar o menu'}).click();
  const cover = menu.locator('[data-mask="split"]');
  await cover.waitFor();
  await waitForVisualState(page);
  await menu.screenshot({ path:join(directory,'motion-portfolio-menu.png') });
  await menu.getByRole('button',{name:'Fechar demonstração'}).click();

  result.motion.layoutShifts = await page.evaluate(() =>
    window.titaniumAuditLayoutShifts
  );
}

async function waitForSection(page, selector) {
  await page.waitForFunction(target => {
    const element = document.querySelector(target);
    if (!element) return false;
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    const top = element.getBoundingClientRect().top + scrollY;
    const margin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
    const destination = Math.max(0, Math.min(top - margin, maxScroll));
    return Math.abs(scrollY - destination) <= 2;
  }, selector);
}

async function testNavigation(page, motion) {
  const nav = page.getByRole('navigation', { name: 'Navegação principal' });
  const links = [['Projetos', '#projetos'], ['Serviços', '#servicos'], ['Beatrice', '#beatrice'], ['Contato', '#contato']];
  const mobileMenu = page.locator('.mobile-menu');
  const trigger = mobileMenu.locator('summary');
  const mobile = await trigger.isVisible();
  if (mobile) {
    await trigger.click();
    await page.keyboard.press('Escape');
    assert.equal(await mobileMenu.getAttribute('open'), null, 'Escape deve fechar o menu');
    assert(await trigger.evaluate(element => document.activeElement === element));
  }
  for (const [label, hash] of links) {
    if (mobile) await trigger.click();
    await nav.getByRole('link', { name: label, exact: true }).click();
    assert.equal(new URL(page.url()).hash, hash);
    if (mobile) assert.equal(await mobileMenu.getAttribute('open'), null);
    if (motion) await waitForSection(page, hash);
  }

  const actions = [
    ['#inicio', 'Explorar projetos', '#projetos'],
    ['#inicio', 'Criar meu projeto com Beatrice', '#beatrice'],
    ['#contato', 'Iniciar meu briefing', '#beatrice'],
  ];
  for (const [section, label, hash] of actions) {
    await page.locator(section).getByRole('link', { name: new RegExp(label) }).click();
    assert.equal(new URL(page.url()).hash, hash);
    if (motion) await waitForSection(page, hash);
  }
}

async function testBriefing(page, directory) {
  const briefing = page.locator('#beatrice');
  const next = briefing.getByRole('button', { name: 'Continuar' });
  const field = briefing.getByRole('textbox');
  const waitForFocus = locator => page.waitForFunction(
    element => document.activeElement === element, locator
  );
  await briefing.getByRole('button', { name: 'Começar briefing' }).click();
  await next.click();
  await briefing.getByRole('alert').waitFor();
  assert.equal(await field.getAttribute('aria-invalid'), 'true');
  await waitForFocus(await field.elementHandle());
  await briefing.screenshot({ path: join(directory, 'beatrice-erro.png') });

  const answers = ['Nero', 'Loja de jogos', 'Jogos físicos, videogames, lançamentos',
    'Pessoas interessadas em videogames', 'Facilitar atendimento e apresentar produtos',
    'Cyberpunk', 'Catálogo, categorias, destaques e contato', 'a definir', 'WhatsApp'];
  for (const [index, value] of answers.entries()) {
    await field.fill(value);
    await next.click();
    if (index === 0) {
      await briefing.getByRole('button', { name: 'Voltar' }).click();
      assert.equal(await field.inputValue(), value);
      await briefing.getByRole('button', { name: 'Salvar resposta' }).click();
    }
  }

  const review = briefing.getByRole('heading', { name: 'Seu briefing, em resumo.' });
  await review.waitFor();
  await waitForFocus(await review.elementHandle());
  for (const value of answers.filter(value => value !== 'a definir')) {
    assert(await briefing.getByText(value, { exact: true }).isVisible());
  }
  await briefing.screenshot({ path: join(directory, 'beatrice-resumo.png') });
  await briefing.getByRole('button', { name: /^Editar: Preferências visuais/ }).click();
  assert.equal(await field.inputValue(), 'Cyberpunk');
  await waitForFocus(await field.elementHandle());
  await field.fill('Cyberpunk escuro');
  await briefing.getByRole('button', { name: 'Salvar resposta' }).click();
  await briefing.getByText('Cyberpunk escuro', { exact: true }).waitFor();
  await briefing.getByRole('checkbox', { name: /Autorizo guardar/ }).check();
  await briefing.getByRole('button', { name: 'Gerar demonstração' }).click();
  await page.frameLocator('iframe[title="Demonstração independente do site"]')
    .getByText('Demonstração independente. Site conceitual, não oficial.').waitFor();
  await page.frameLocator('iframe[title="Demonstração independente do site"]')
    .getByRole('heading', { name: 'Encontre seu próximo jogo' }).waitFor();
  const frame = page.frameLocator('iframe[title="Demonstração independente do site"]');
  const previewLayout = await frame.locator('html').evaluate(element => ({
    width: element.clientWidth,
    overflow: element.scrollWidth - element.clientWidth,
  }));
  assert(previewLayout.width > 0 && previewLayout.overflow <= 1, 'Overflow na prévia da Nero');
  await briefing.locator('iframe').screenshot({ path: join(directory, 'beatrice-nero.png') });
  const [full] = await Promise.all([
    page.waitForEvent('popup'),
    briefing.getByRole('link', { name: 'Abrir site completo' }).click(),
  ]);
  try {
    await full.getByRole('heading', { name: 'Encontre seu próximo jogo' }).waitFor();
    await full.screenshot({ path: join(directory, 'beatrice-nero-site.png'), fullPage: true });
  } finally {
    await full.close();
  }
  await briefing.getByRole('button', { name: 'Voltar ao briefing' }).click();
  await briefing.getByRole('button', { name: /^Editar: Nome do negócio/ }).click();
  await field.fill('Nero Jogos');
  await briefing.getByRole('button', { name: 'Salvar resposta' }).click();
  await briefing.getByText('Nero Jogos', { exact: true }).waitFor();
  await briefing.getByRole('button', { name: 'Gerar demonstração' }).click();
  await frame.getByText('Nero Jogos', { exact: true }).first().waitFor();
  await briefing.getByRole('button', { name: 'Excluir sessão e recomeçar' }).click();
  await briefing.getByRole('button', { name: 'Começar briefing' }).waitFor();
}

async function check(result, name, run) {
  try {
    await run();
    result.checks[name] = { passed: true };
  } catch (error) {
    result.checks[name] = { passed: false, error: error.message };
  }
}

async function audit() {
  const url = process.env.TITANIUM_AUDIT_URL || process.env.LUNARIUS_URL || 'http://127.0.0.1:3000/';
  const args = process.argv.slice(2);
  const motion = args.includes('--motion');
  const reducedMotion = motion ? 'no-preference' : 'reduce';
  const timestamp = new Date().toISOString().replaceAll(':', '-');
  const output = resolve(args.find(arg => arg !== '--motion') ||
    join('audit-results', motion ? `${timestamp}-motion` : timestamp));
  const report = { url, output, reducedMotion, viewports: [] };
  await mkdir(output, { recursive: true });
  console.log(`Resultados: ${output}`);

  let browser;
  try {
    const { chromium } = require('playwright');
    browser = await chromium.launch();
    for (const [width, height] of sizes) {
      const directory = join(output, `${width}x${height}`);
      const result = { width, height, console: [], checks: {} };
      report.viewports.push(result);
      await mkdir(directory, { recursive: true });
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion });
      page.setDefaultTimeout(6000);
      page.on('pageerror', error => result.console.push({ type: 'pageerror', text: error.message }));
      page.on('console', message => {
        if (['error', 'warning'].includes(message.type())) {
          result.console.push({ type: message.type(), text: message.text() });
        }
      });

      try {
        await check(result, 'http', async () => {
          const response = await page.goto(url, { timeout: 15000 });
          assert(response?.ok(), `Resposta HTTP: ${response?.status()}`);
          result.httpStatus = response.status();
          if (motion) {
            await page.evaluate(() => {
              const samples = [];
              const observer = new PerformanceObserver(list => {
                for (const entry of list.getEntries()) {
                  if (!entry.hadRecentInput) samples.push(entry.value);
                }
              });
              observer.observe({ type: 'layout-shift', buffered: true });
              window.titaniumAuditLayoutShifts = samples;
            });
          }
          await waitForVisualState(page);
        });
        if (!result.checks.http.passed) continue;
        await check(result, 'pagina', () => page.screenshot({ path: join(directory, 'pagina.png'), fullPage: true }));
        for (const [name, selector] of Object.entries(sections)) {
          await check(result, `captura:${name}`, () => page.locator(selector).screenshot({ path: join(directory, name + '.png') }));
        }
        await check(result, 'layout', async () => {
          result.layout = await page.evaluate(inspectLayout);
          assert(result.layout.overflow <= 1, `Overflow: ${result.layout.overflow}px`);
          assert.deepEqual(result.layout.clipped, [], 'Elementos fora do enquadramento');
          assert(result.layout.typography.every(item => item.size >= 14), 'Texto abaixo de 14 px');
          assert.equal(result.layout.reducedMotion, !motion, 'Preferência de movimento do monólito');
          if (!motion) assert.equal(result.layout.titleAnimation, 'none', 'Título com movimento reduzido');
        });
        if (motion) {
          await check(result, 'movimento', async () => {
            result.motion = {};
            await testMotion(page, directory, result);
          });
        }
        await check(result, 'teclado', async () => {
          await page.keyboard.press('Tab');
          const skip = page.getByRole('link', { name: 'Ir para o conteúdo' });
          const state = await skip.evaluate(element => ({
            focused: document.activeElement === element,
            outline: getComputedStyle(element).outlineStyle,
          }));
          assert(state.focused && state.outline !== 'none', 'Link de salto sem foco visível');
        });
        await check(result, 'navegacao', () => testNavigation(page, motion));
        await check(result, 'servicos-e-estudos', async () => {
          const details = page.locator('.service-row').last();
          await details.locator('summary').click();
          assert(await details.getAttribute('open') !== null);
          const entries = page.locator('#projetos article[data-study]');
          assert.equal(await entries.count(),10);
          const menu = page.locator('#projeto-nero');
          await menu.getByRole('button',{ name:'Explorar o menu' }).click();
          await menu.getByRole('button',{ name:'Da brasa',exact:true }).click();
          assert.equal(await menu.getByRole('button',{name:'Da brasa',exact:true}).getAttribute('aria-pressed'),'true');
          await menu.getByRole('button',{name:'Fechar demonstração'}).click();
        });
        if (width === 360) {
          await check(result, 'texto-ampliado', async () => {
            const zoom = await page.addStyleTag({ content: 'html { font-size: 125% }' });
            try {
              const enlarged = await page.evaluate(inspectLayout);
              assert(enlarged.overflow <= 1, `Overflow com texto ampliado: ${enlarged.overflow}px`);
              assert.deepEqual(enlarged.clipped, []);
              await page.screenshot({ path: join(directory, 'texto-125.png'), fullPage: true });
            } finally {
              await zoom.evaluate(element => element.remove());
            }
          });
        }
        // A sessão tem limite de cinco criações por IP por minuto.
        if ([1440, 768, 360].includes(width)) await check(result, 'briefing', () => testBriefing(page, directory));
        await check(result, 'console', () => {
          assert.deepEqual(result.console.filter(item => item.type !== 'warning'), []);
        });
      } finally {
        await page.close();
      }
    }
  } catch (error) {
    report.failure = error.message;
    console.error(error.message);
    if (error.code === 'MODULE_NOT_FOUND') {
      console.error('Instale Playwright seguindo docs/TITANIUM_VISUAL_AUDIT.md.');
    }
  } finally {
    try {
      await browser?.close();
    } finally {
      await writeFile(join(output, 'resultado.json'), JSON.stringify(report, null, 2) + '\n');
    }
  }

  if (report.failure || report.viewports.some(result =>
    Object.values(result.checks).some(check => !check.passed)
  )) process.exitCode = 1;
}

audit().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
