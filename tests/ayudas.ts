// Ayudas compartidas por las specs: datos de prueba y respuestas interceptadas de la API.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, type Page, type Route } from '@playwright/test';

export const API = '**/api.coingecko.com/api/v3/simple/price**';
const AHORA = 1793740000;

/** Respuesta de PRUEBA (no son cotizaciones reales). */
export const OK = {
  bitcoin: { usd: 83244.12, usd_24h_change: 1.2345, last_updated_at: AHORA },
  ethereum: { usd: 2450.26, usd_24h_change: -2.5, last_updated_at: AHORA },
  solana: { usd: 106.31, usd_24h_change: 0.4, last_updated_at: AHORA },
};

export const idsDe = (url: string) => new URL(url).searchParams.get('ids')?.split(',') ?? [];
export const filtrarOk = (url: string) =>
  Object.fromEntries(Object.entries(OK).filter(([id]) => idsDe(url).includes(id)));

type Responder = (route: Route) => Promise<void> | void;

/** Intercepta la API y devuelve la lista de URL pedidas. Por defecto responde con OK. */
export async function interceptarApi(
  page: Page,
  responder: Responder = (r) => r.fulfill({ json: filtrarOk(r.request().url()) }),
): Promise<string[]> {
  const pedidos: string[] = [];
  await page.route(API, (route) => {
    pedidos.push(route.request().url());
    return responder(route);
  });
  return pedidos;
}

export async function consultar(page: Page) {
  await page.getByRole('button', { name: 'Consultar precios' }).click();
}

export async function esperarResultados(page: Page) {
  await expect(page.getByRole('heading', { level: 3 }).first()).toBeVisible();
}

export const tarjetas = (page: Page) => page.locator('.lista-tarjetas > li');
export const estado = (page: Page) => page.getByRole('status');

const requerir = createRequire(import.meta.url);
const AXE = readFileSync(requerir.resolve('axe-core/axe.min.js'), 'utf8');

/** Corre axe-core en la página y devuelve las violaciones encontradas. */
export async function violacionesAxe(page: Page): Promise<string[]> {
  await page.addScriptTag({ content: AXE });
  return page.evaluate(async () => {
    const w = window as unknown as {
      axe: { run: (d: Document) => Promise<{ violations: { id: string; impact: string }[] }> };
    };
    const r = await w.axe.run(document);
    return r.violations.map((v) => `${v.id} (${v.impact})`);
  });
}
