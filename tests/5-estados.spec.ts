import { expect, test } from '@playwright/test';
import { OK, consultar, esperarResultados, estado, interceptarApi } from './ayudas';

test.describe('5. Estados', () => {
  test('inicial → carga (botón bloqueado, un solo pedido) → resultado', async ({ page }) => {
    let liberar: () => void = () => {};
    const espera = new Promise<void>((r) => (liberar = r));
    const pedidos = await interceptarApi(page, async (r) => {
      await espera;
      await r.fulfill({ json: OK });
    });
    await page.goto('/');
    await expect(estado(page)).toContainText('Todavía no hiciste');
    await consultar(page);
    await expect(estado(page)).toContainText('Cargando…');
    const boton = page.getByRole('button', { name: 'Consultando…' });
    await expect(boton).toBeDisabled();
    await page.keyboard.press('Enter');
    liberar();
    await esperarResultados(page);
    expect(pedidos).toHaveLength(1);
    await expect(estado(page)).toContainText('3 resultados');
  });

  test('vacío: respuesta {} muestra “Sin datos”, sin reintento', async ({ page }) => {
    await interceptarApi(page, (r) => r.fulfill({ json: {} }));
    await page.goto('/');
    await consultar(page);
    await expect(estado(page)).toContainText('Sin datos.');
    await expect(page.locator('[data-estado]')).toHaveAttribute('data-estado', 'vacio');
    await expect(page.getByRole('button', { name: /intentar/ })).toHaveCount(0);
  });

  test('sin coincidencias con la búsqueda', async ({ page }) => {
    await interceptarApi(page);
    await page.goto('/');
    await page.getByLabel('Buscar por nombre o símbolo').fill('dogecoin');
    await consultar(page);
    await expect(estado(page)).toContainText('Sin coincidencias.');
  });

  test('error 500 → reintento → resultado, sin perder el foco', async ({ page }) => {
    let fallar = true;
    await interceptarApi(page, (r) =>
      fallar ? r.fulfill({ status: 500, body: 'x' }) : r.fulfill({ json: OK }),
    );
    await page.goto('/');
    await consultar(page);
    const reintento = page.getByRole('button', { name: 'Volver a intentar la consulta' });
    await expect(estado(page)).toContainText('código 500');
    fallar = false;
    await reintento.focus();
    await page.keyboard.press('Enter');
    await esperarResultados(page);
    await expect(estado(page)).toBeFocused();
  });
});
