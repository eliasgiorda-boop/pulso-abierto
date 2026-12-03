import { expect, test } from '@playwright/test';
import { OK, consultar, esperarResultados, estado, interceptarApi, tarjetas } from './ayudas';

test.describe('3. Pantallas y datos reales', () => {
  for (const ancho of [320, 375, 768, 1280]) {
    test(`sin desplazamiento horizontal a ${ancho} px`, async ({ page }) => {
      await page.setViewportSize({ width: ancho, height: 900 });
      await interceptarApi(page);
      await page.goto('/');
      await consultar(page);
      await esperarResultados(page);
      const desborde = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(desborde).toBeLessThanOrEqual(0);
    });
  }

  test('escritorio: tres tarjetas en una línea y del mismo ancho', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await interceptarApi(page);
    await page.goto('/');
    await consultar(page);
    await esperarResultados(page);
    const cajas = await tarjetas(page).evaluateAll((ls) =>
      ls
        .map((l) => l.getBoundingClientRect())
        .map((r) => ({ top: Math.round(r.top), ancho: Math.round(r.width) })),
    );
    expect(cajas).toHaveLength(3);
    expect(new Set(cajas.map((c) => c.top)).size).toBe(1);
    const anchos = cajas.map((c) => c.ancho);
    expect(Math.max(...anchos) - Math.min(...anchos)).toBeLessThanOrEqual(1);
  });

  test('precio menor a 1 USD y variación no informada', async ({ page }) => {
    await interceptarApi(page, (r) =>
      r.fulfill({ json: { bitcoin: { usd: 0.000123 }, ethereum: OK.ethereum, solana: OK.solana } }),
    );
    await page.goto('/');
    await consultar(page);
    const btc = tarjetas(page).filter({ hasText: 'Bitcoin' });
    await expect(btc).toContainText('0,000123');
    await expect(btc).toContainText('no informada');
  });

  test('respuesta parcial: avisa qué monedas no llegaron', async ({ page }) => {
    await interceptarApi(page, (r) => r.fulfill({ json: { bitcoin: OK.bitcoin } }));
    await page.goto('/');
    await consultar(page);
    await expect(estado(page)).toContainText('no devolvió datos de: Ethereum, Solana');
  });
});
