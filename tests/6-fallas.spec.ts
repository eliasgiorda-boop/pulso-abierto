import { expect, test, type Route } from '@playwright/test';
import { consultar, estado, interceptarApi } from './ayudas';

const casos: [string, (r: Route) => Promise<void>, string][] = [
  ['límite de consultas (429)', (r) => r.fulfill({ status: 429, body: '' }), 'límite de consultas'],
  ['sin conexión', (r) => r.abort('internetdisconnected'), 'No se pudo conectar'],
  [
    'JSON inválido',
    (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{roto' }),
    'no es un JSON válido',
  ],
  [
    'usd no numérico (Zod)',
    (r) => r.fulfill({ json: { bitcoin: { usd: 'mucho' } } }),
    'no tiene el formato esperado',
  ],
];

test.describe('6. Fallas', () => {
  for (const [nombre, responder, texto] of casos) {
    test(`${nombre}: mensaje comprensible y reintento`, async ({ page }) => {
      const errores: string[] = [];
      page.on('pageerror', (e) => errores.push(e.message));
      await interceptarApi(page, responder);
      await page.goto('/');
      await consultar(page);
      await expect(
        page.getByRole('button', { name: 'Volver a intentar la consulta' }),
      ).toBeVisible();
      await expect(estado(page)).toContainText(texto);
      expect(errores).toEqual([]);
    });
  }

  test('demora de más de 10 s: mensaje de demora', async ({ page }) => {
    test.setTimeout(30_000);
    await interceptarApi(page, () => new Promise(() => {}));
    await page.goto('/');
    await consultar(page);
    await expect(estado(page)).toContainText('tardó demasiado', { timeout: 15_000 });
  });
});
