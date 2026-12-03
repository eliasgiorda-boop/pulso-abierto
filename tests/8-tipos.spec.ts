import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// Revisión estática: no necesita navegador. Corre en la raíz del proyecto.
const correr = (cmd: string) => execSync(cmd, { stdio: 'pipe' }).toString();
const buscar = (patron: string) => {
  try {
    return correr(`grep -rnE "${patron}" src index.html`).trim();
  } catch {
    return '';
  }
};

test.describe('8. Tipos y revisión estática', () => {
  test('TypeScript estricto sin errores', () => {
    expect(() => correr('npx tsc --noEmit')).not.toThrow();
  });

  test('ESLint sin errores (hooks y no-explicit-any)', () => {
    expect(() => correr('npx eslint src')).not.toThrow();
  });

  test('sin any, innerHTML, querySelector ni var en el código de la aplicación', () => {
    const hallado = [
      buscar(':\\s*any\\b'),
      buscar('innerHTML|querySelector'),
      buscar('\\bvar '),
    ].filter(Boolean);
    expect(hallado).toEqual([]);
  });

  test('CSS solo en hoja externa', () => {
    expect(buscar('<style|style=\\{|style="')).toBe('');
    expect(readFileSync('index.html', 'utf8')).toContain(
      'rel="stylesheet" href="/src/estilos.css"',
    );
  });

  test('el foco nunca se elimina sin reemplazo', () => {
    const css = readFileSync('src/estilos.css', 'utf8');
    expect(css).toContain(':focus-visible');
    const sinReemplazo = css
      .split('}')
      .filter((b) => b.includes('outline: none') && !b.includes('.principal:focus'));
    expect(sinReemplazo).toEqual([]);
  });

  test('la respuesta de la API no usa afirmaciones de tipo (pasa por Zod)', () => {
    const servicio = readFileSync('src/features/criptomonedas/servicio.ts', 'utf8');
    expect(servicio).not.toMatch(/\bas [A-Z[]/);
    expect(servicio).toContain('safeParse');
  });
});
