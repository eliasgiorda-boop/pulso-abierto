import { expect, test } from '@playwright/test';
import { consultar, esperarResultados, interceptarApi } from './ayudas';

test.describe('1. Estructura', () => {
  test.beforeEach(async ({ page }) => {
    await interceptarApi(page);
  });

  for (const ruta of ['/', '/criptomonedas/bitcoin', '/criptomonedas/dogecoin', '/no-existe']) {
    test(`un h1 y las regiones principales en ${ruta}`, async ({ page }) => {
      await page.goto(ruta);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.getByRole('banner')).toHaveCount(1);
      await expect(page.getByRole('main')).toHaveCount(1);
      await expect(page.getByRole('contentinfo')).toHaveCount(1);
    });
  }

  test('encabezados sin saltos de nivel', async ({ page }) => {
    await page.goto('/');
    await consultar(page);
    await esperarResultados(page);
    const niveles = await page.$$eval('h1,h2,h3,h4,h5,h6', (hs) =>
      hs.map((h) => Number(h.tagName[1])),
    );
    for (let i = 1; i < niveles.length; i++)
      expect(niveles[i] - niveles[i - 1]).toBeLessThanOrEqual(1);
  });

  test('sin CSS el contenido mantiene orden y jerarquía', async ({ page }) => {
    await page.goto('/');
    await consultar(page);
    await esperarResultados(page);
    await page.evaluate(() => {
      for (const hoja of Array.from(document.styleSheets)) hoja.disabled = true;
    });
    const posiciones = await page.evaluate(() =>
      [
        '.saltar',
        'header',
        'h1',
        'form',
        '[role=status]',
        '#titulo-resultados',
        '.lista-tarjetas',
        'footer',
      ].map((s) => document.querySelector(s)?.getBoundingClientRect().top ?? -1),
    );
    posiciones.forEach((y, i) => {
      expect(y).toBeGreaterThanOrEqual(0);
      if (i > 0) expect(y).toBeGreaterThanOrEqual(posiciones[i - 1]);
    });
  });
});
