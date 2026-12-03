import type { Cotizacion } from '../tipos';
import { TarjetaCripto } from './TarjetaCripto';

type ListaCriptomonedasProps = {
  cotizaciones: readonly Cotizacion[];
};

/** Representa la colección y delega cada registro en una tarjeta. */
export function ListaCriptomonedas({ cotizaciones }: ListaCriptomonedasProps) {
  return (
    <ul className="lista-tarjetas">
      {cotizaciones.map((cotizacion) => (
        // Clave estable: el id de CoinGecko, no la posición (el orden cambia al ordenar o filtrar).
        <li key={cotizacion.id}>
          <TarjetaCripto cotizacion={cotizacion} />
        </li>
      ))}
    </ul>
  );
}
