import { expect, test } from '@playwright/test';
import {
  consultar,
  esperarResultados,
  filtrarOk,
  interceptarApi,
  tarjetas,
  violacionesAxe,
} from './ayudas';

test.describe('2. Teclado y lector de pantalla', () => {
  test('el primer Tab va al salto y el foco siempre es visible', async ({ page }) => {
    await interceptarApi(page);
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toHaveText('Saltar al contenido principal');
    await consultar(page);
    await esperarResultados(page);
    await page.locator('.saltar').focus();
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press('Tab');
      const foco = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const cs = getComputedStyle(el);
        return { tag: el.tagName, contorno: cs.outlineStyle, ancho: cs.outlineWidth };
      });
      if (foco.tag === 'BODY') break;
      expect(foco.contorno, `foco sin contorno en ${foco.tag}`).not.toBe('none');
      expect(foco.ancho).not.toBe('0px');
    }
  });

  test('el formulario se envía con Enter', async ({ page }) => {
    const pedidos = await interceptarApi(page);
    await page.goto('/');
    await page.getByLabel('Buscar por nombre o símbolo').fill('eth');
    await page.keyboard.press('Enter');
    await esperarResultados(page);
    expect(pedidos).toHaveLength(1);
    await expect(tarjetas(page)).toHaveCount(1);
  });

  test('favorita: botón con aria-pressed', async ({ page }) => {
    await interceptarApi(page);
    await page.goto('/');
    await consultar(page);
    const boton = page.getByRole('button', { name: /Bitcoin/ });
    await expect(boton).toHaveAttribute('aria-pressed', 'false');
    await boton.press('Enter');
    await expect(boton).toHaveAttribute('aria-pressed', 'true');
  });

  test('al desmarcar con el filtro de favoritas, el foco no se pierde', async ({ page }) => {
    await interceptarApi(page);
    await page.goto('/');
    await consultar(page);
    await page.getByRole('button', { name: /Bitcoin/ }).press('Enter');
    await page.getByLabel('Mostrar').selectOption('favoritas');
    await consultar(page);
    await expect(tarjetas(page)).toHaveCount(1);
    // La tarjeta sale del listado al desmarcarla: el foco pasa al título de los resultados.
    await page.getByRole('button', { name: /Bitcoin/ }).press('Enter');
    await expect(tarjetas(page)).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Resultados' })).toBeFocused();
  });

  test('región viva desde el inicio y SVG decorativos ocultos', async ({ page }) => {
    await interceptarApi(page);
    await page.goto('/');
    await expect(page.getByRole('status')).toHaveAttribute('aria-live', 'polite');
    await consultar(page);
    await esperarResultados(page);
    const visibles = await page.$$eval(
      'svg',
      (s) => s.filter((x) => x.getAttribute('aria-hidden') !== 'true').length,
    );
    expect(visibles).toBe(0);
  });

  for (const ancho of [375, 1280]) {
    test(`axe-core sin violaciones a ${ancho} px`, async ({ page }) => {
      await page.setViewportSize({ width: ancho, height: 900 });
      let fallar = false;
      await interceptarApi(page, (r) =>
        fallar
          ? r.fulfill({ status: 500, body: 'x' })
          : r.fulfill({ json: filtrarOk(r.request().url()) }),
      );
      await page.goto('/');
      expect(await violacionesAxe(page), 'inicial').toEqual([]);
      await consultar(page);
      await esperarResultados(page);
      expect(await violacionesAxe(page), 'resultado').toEqual([]);
      await page.goto('/criptomonedas/solana');
      await expect(page.locator('.tarjeta-detalle')).toBeVisible();
      expect(await violacionesAxe(page), 'detalle').toEqual([]);
      await page.goto('/no-existe');
      expect(await violacionesAxe(page), '404').toEqual([]);
      fallar = true;
      await page.goto('/');
      await consultar(page);
      await expect(
        page.getByRole('button', { name: 'Volver a intentar la consulta' }),
      ).toBeVisible();
      expect(await violacionesAxe(page), 'error').toEqual([]);
    });
  }
});
