import { useFavoritasStore } from '../favoritas.store';
import type { CoinId } from '../tipos';
import { IconoEstrella } from './IconoEstrella';

type BotonFavoritaProps = {
  id: CoinId;
  nombre: string;
};

/**
 * Acción que modifica el estado de la interfaz: por eso es un botón y no un enlace.
 * El texto es fijo; el estado lo anuncia aria-pressed y lo muestra la estrella llena o vacía
 * (forma, no solo color). Cambiar también el texto haría que el lector lo anunciara dos veces.
 */
export function BotonFavorita({ id, nombre }: BotonFavoritaProps) {
  // Selectores: el botón solo se entera de si su moneda es favorita y de la acción.
  const esFavorita = useFavoritasStore((estado) => estado.favoritas.includes(id));
  const alternarFavorita = useFavoritasStore((estado) => estado.alternarFavorita);

  return (
    <button
      type="button"
      className={`boton boton-favorita${esFavorita ? ' es-favorita' : ''}`}
      aria-pressed={esFavorita}
      onClick={() => alternarFavorita(id)}
    >
      <IconoEstrella rellena={esFavorita} />
      <span>Favorita</span>
      <span className="visualmente-oculto">: {nombre}</span>
    </button>
  );
}
