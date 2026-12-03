// Estado global: las criptomonedas favoritas. Lo usan el listado y el detalle,
// que son páginas distintas, y tiene que conservarse al recargar.

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { esCoinId } from './catalogo';
import type { CoinId } from './tipos';

type FavoritasStore = {
  /** Identificadores de las criptomonedas marcadas como favoritas. */
  favoritas: CoinId[];
  /** Agrega el identificador si no estaba y lo quita si estaba. */
  alternarFavorita: (id: CoinId) => void;
};

/**
 * Lo guardado en localStorage llega de afuera, como la respuesta de la API: se revisa antes de usarlo.
 * Devuelve solo los identificadores admitidos; si lo guardado no es una lista, devuelve una vacía.
 */
function leerFavoritasGuardadas(guardado: unknown): CoinId[] {
  if (typeof guardado !== 'object' || guardado === null || !('favoritas' in guardado)) return [];
  const { favoritas } = guardado;
  return Array.isArray(favoritas) ? favoritas.filter(esCoinId) : [];
}

export const useFavoritasStore = create<FavoritasStore>()(
  persist(
    (set) => ({
      favoritas: [],
      // Actualización inmutable: filter y el operador de propagación crean un arreglo nuevo.
      alternarFavorita: (id) =>
        set((estado) => ({
          favoritas: estado.favoritas.includes(id)
            ? estado.favoritas.filter((favorita) => favorita !== id)
            : [...estado.favoritas, id],
        })),
    }),
    {
      // Clave de localStorage. El store solo tiene favoritas: no hace falta elegir qué guardar.
      name: 'pulso-abierto-favoritas',
      // Al recuperar, se conserva el estado actual y se reemplazan las favoritas por las revisadas.
      merge: (guardado, actual) => ({ ...actual, favoritas: leerFavoritasGuardadas(guardado) }),
    },
  ),
);
