import { expect, test } from '@playwright/test';
import { consultar, esperarResultados, filtrarOk, idsDe, interceptarApi } from './ayudas';

test.describe('7. Datos externos y navegación', () => {
  test('URL pedida a CoinGecko con los parámetros esperados', async ({ page }) => {
    const pedidos = await interceptarApi(page);
    await page.goto('/');
    await consultar(page);
    await esperarResultados(page);
    const u = new URL(pedidos[0]);
    expect(u.origin + u.pathname).toBe('https://api.coingecko.com/api/v3/simple/price');
    expect(u.searchParams.get('ids')).toBe('bitcoin,ethereum,solana');
    expect(u.searchParams.get('vs_currencies')).toBe('usd');
  });

  test('enlace al detalle y vuelta conservando resultados y favoritas', async ({ page }) => {
    await interceptarApi(page);
    await page.goto('/');
    await consultar(page);
    await page.getByRole('button', { name: /Ethereum/ }).click();
    await page.getByRole('link', { name: /Solana/ }).click();
    await expect(page).toHaveURL(/\/criptomonedas\/solana$/);
    await expect(page.locator('.tarjeta-detalle')).toBeVisible();
    await expect(page).toHaveTitle(/^Solana/);
    await expect(page.getByRole('main')).toBeFocused();
    await page.goBack();
    await esperarResultados(page);
    await expect(page.getByRole('button', { name: /Ethereum/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('las favoritas se conservan al recargar y se ven en el detalle', async ({ page }) => {
    await interceptarApi(page);
    await page.goto('/');
    await consultar(page);
    await page.getByRole('button', { name: /Solana/ }).click();
    await page.reload();
    await consultar(page);
    await expect(page.getByRole('button', { name: /Solana/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    // Se desmarca en el detalle y, después de recargar, sigue desmarcada.
    await page.goto('/criptomonedas/solana');
    const enDetalle = page.getByRole('button', { name: /Solana/ });
    await expect(enDetalle).toHaveAttribute('aria-pressed', 'true');
    await enDetalle.click();
    await page.reload();
    await expect(page.getByRole('button', { name: /Solana/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  test('acceso directo y recarga del detalle', async ({ page }) => {
    await interceptarApi(page);
    await page.goto('/criptomonedas/bitcoin');
    await expect(page.locator('.tarjeta-detalle')).toBeVisible();
    await page.reload();
    await expect(page.locator('.tarjeta-detalle')).toBeVisible();
    await expect(page.locator('h1')).toContainText('Bitcoin');
  });

  test('id inexistente y ruta inexistente', async ({ page }) => {
    const pedidos = await interceptarApi(page);
    await page.goto('/criptomonedas/dogecoin');
    await expect(page.getByRole('heading', { name: 'Criptomoneda no encontrada' })).toBeVisible();
    expect(pedidos).toHaveLength(0);
    await page.goto('/cualquier/cosa');
    await expect(page.getByRole('heading', { name: 'Esta página no existe' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Volver/ }).first()).toBeVisible();
  });

  test('la respuesta vieja no pisa la actual', async ({ page }) => {
    await interceptarApi(page, async (r) => {
      if (idsDe(r.request().url())[0] === 'bitcoin')
        await new Promise((res) => setTimeout(res, 2500));
      await r.fulfill({ json: filtrarOk(r.request().url()) }).catch(() => {});
    });
    await page.goto('/criptomonedas/bitcoin');
    await page.getByRole('link', { name: /Ethereum/ }).click();
    await expect(page.locator('.tarjeta-detalle')).toBeVisible();
    await page.waitForTimeout(3000);
    await expect(page.locator('.tarjeta-detalle .tarjeta-titulo')).toContainText('Ethereum');
  });

  test('la solicitud vieja se cancela de verdad (AbortController)', async ({ page }) => {
    await interceptarApi(page, async (r) => {
      if (idsDe(r.request().url())[0] === 'bitcoin')
        await new Promise((res) => setTimeout(res, 2500));
      await r.fulfill({ json: filtrarOk(r.request().url()) }).catch(() => {});
    });
    const canceladas: string[] = [];
    page.on('requestfailed', (req) => {
      if (req.url().includes('simple/price'))
        canceladas.push(`${idsDe(req.url())[0]}: ${req.failure()?.errorText}`);
    });
    await page.goto('/criptomonedas/bitcoin');
    await page.getByRole('link', { name: /Ethereum/ }).click();
    await expect(page.locator('.tarjeta-detalle')).toBeVisible();
    await page.waitForTimeout(500);
    expect(canceladas.some((c) => c.startsWith('bitcoin:'))).toBe(true);
  });

  test('enlaces para navegar y botones para acciones', async ({ page }) => {
    await interceptarApi(page);
    await page.goto('/');
    await consultar(page);
    await esperarResultados(page);
    const conteo = await page.locator('.tarjeta').evaluateAll((ts) =>
      ts.map((t) => ({
        enlaces: t.querySelectorAll('a[href]').length,
        botones: t.querySelectorAll('button').length,
      })),
    );
    for (const t of conteo) expect(t).toEqual({ enlaces: 1, botones: 1 });
  });
});
