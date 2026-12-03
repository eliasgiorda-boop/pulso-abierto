import { expect, test } from '@playwright/test';
import { consultar, interceptarApi, tarjetas } from './ayudas';

const busqueda = 'Buscar por nombre o símbolo';
const nombres = (page: import('@playwright/test').Page) =>
  page
    .locator('.tarjeta-titulo a')
    .evaluateAll((as) => as.map((a) => a.firstChild?.textContent).join());

test.describe('4. Formularios', () => {
  test('búsqueda de una letra: error de Zod junto al campo y sin pedido', async ({ page }) => {
    const pedidos = await interceptarApi(page);
    await page.goto('/');
    const campo = page.getByLabel(busqueda);
    await campo.fill('   b  ');
    await consultar(page);
    const error = page.locator('.error-campo');
    await expect(error).toContainText('Error:');
    await expect(campo).toHaveAttribute('aria-invalid', 'true');
    await expect(campo).toHaveAttribute(
      'aria-describedby',
      new RegExp((await error.getAttribute('id')) ?? 'x'),
    );
    await expect(campo).toBeFocused();
    expect(pedidos).toHaveLength(0);
  });

  test('opción del select fuera de las admitidas: error de Zod y sin pedido', async ({ page }) => {
    const pedidos = await interceptarApi(page);
    await page.goto('/');
    await page.evaluate(() => {
      const opcion = document.createElement('option');
      opcion.value = 'trucho';
      opcion.textContent = 'Opción inyectada';
      document.querySelector('select')?.append(opcion);
    });
    await page.getByLabel('Mostrar', { exact: true }).selectOption('trucho');
    await consultar(page);
    await expect(page.getByLabel('Mostrar', { exact: true })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(pedidos).toHaveLength(0);
  });

  test('la búsqueda filtra y recorta espacios; vacía muestra las tres', async ({ page }) => {
    await interceptarApi(page);
    await page.goto('/');
    await page.getByLabel(busqueda).fill('  sol ');
    await consultar(page);
    await expect(tarjetas(page)).toHaveCount(1);
    await expect(page.getByLabel(busqueda)).toHaveValue('sol');
    await page.getByLabel(busqueda).fill('');
    await consultar(page);
    await expect(tarjetas(page)).toHaveCount(3);
  });

  test('filtro “Mostrar”: suben, bajan y favoritas', async ({ page }) => {
    await interceptarApi(page);
    await page.goto('/');
    const mostrar = page.getByLabel('Mostrar', { exact: true });
    await mostrar.selectOption('bajan');
    await consultar(page);
    await expect(tarjetas(page)).toHaveCount(1);
    expect(await nombres(page)).toBe('Ethereum');
    await mostrar.selectOption('suben');
    await consultar(page);
    await expect(tarjetas(page)).toHaveCount(2);
    expect(await nombres(page)).toBe('Bitcoin,Solana');
    await page.getByRole('button', { name: /Solana/ }).click();
    await mostrar.selectOption('favoritas');
    await consultar(page);
    await expect(tarjetas(page)).toHaveCount(1);
    await page.getByRole('button', { name: /Solana/ }).click();
    await expect(page.getByText('Ninguna criptomoneda cumple el filtro')).toBeVisible();
  });

  test('etiquetas visibles asociadas a cada control', async ({ page }) => {
    await interceptarApi(page);
    await page.goto('/');
    await expect(page.getByLabel(busqueda)).toBeVisible();
    await expect(page.getByLabel('Mostrar', { exact: true })).toBeVisible();
  });
});
