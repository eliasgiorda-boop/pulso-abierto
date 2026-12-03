// Funciones puras del listado: no dependen de React, reciben datos y devuelven datos.

import type { CoinId, Cotizacion, Criterios } from './tipos';

function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function cumpleMostrar(c: Cotizacion, criterios: Criterios, favoritas: readonly CoinId[]): boolean {
  switch (criterios.mostrar) {
    case 'todas':
      return true;
    case 'suben':
      return c.variacion24h !== null && c.variacion24h > 0;
    case 'bajan':
      return c.variacion24h !== null && c.variacion24h < 0;
    case 'favoritas':
      return favoritas.includes(c.id);
  }
}

/**
 * Colección visible: se calcula a partir de los datos originales, los criterios y las favoritas
 * (dato derivado). `filter` devuelve un arreglo nuevo: los datos originales no se modifican.
 */
export function filtrarCotizaciones(
  datos: readonly Cotizacion[],
  criterios: Criterios,
  favoritas: readonly CoinId[],
): Cotizacion[] {
  const termino = normalizar(criterios.busqueda);
  return datos.filter(
    (c) =>
      (!termino ||
        normalizar(c.nombre).includes(termino) ||
        normalizar(c.simbolo).includes(termino)) &&
      cumpleMostrar(c, criterios, favoritas),
  );
}
