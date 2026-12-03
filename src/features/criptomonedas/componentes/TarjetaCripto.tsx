import { Link } from 'react-router';
import { formatearFechaHora, formatearUsd } from '../../../shared/formato';
import { useFavoritasStore } from '../favoritas.store';
import type { Cotizacion } from '../tipos';
import { BotonFavorita } from './BotonFavorita';
import { InsigniaMoneda } from './InsigniaMoneda';
import { Variacion } from './Variacion';

type TarjetaCriptoProps = {
  cotizacion: Cotizacion;
  /** En el listado el título enlaza al detalle; en el detalle se muestra ampliada. */
  variante?: 'resumen' | 'detalle';
};

/** Componente reutilizable: representa una criptomoneda en el listado y en el detalle. */
export function TarjetaCripto({ cotizacion, variante = 'resumen' }: TarjetaCriptoProps) {
  const { id, nombre, simbolo, usd, variacion24h, actualizadoEn } = cotizacion;
  const esFavorita = useFavoritasStore((estado) => estado.favoritas.includes(id));
  const idTitulo = `titulo-${id}-${variante}`;
  const Encabezado = variante === 'detalle' ? 'h2' : 'h3';

  return (
    <article
      className={`tarjeta tarjeta-${variante}${esFavorita ? ' tarjeta-favorita' : ''}`}
      aria-labelledby={idTitulo}
    >
      <div className="tarjeta-cabecera">
        <InsigniaMoneda id={id} />
        <Encabezado id={idTitulo} className="tarjeta-titulo">
          {variante === 'resumen' ? (
            <Link to={`/criptomonedas/${id}`}>
              {nombre}
              <span className="visualmente-oculto">: ver detalle</span>
            </Link>
          ) : (
            nombre
          )}{' '}
          <abbr className="tarjeta-simbolo" title={nombre}>
            {simbolo}
          </abbr>
        </Encabezado>
      </div>

      <p className="tarjeta-etiqueta">Precio en dólares estadounidenses (USD)</p>
      <p className="tarjeta-precio">
        <data value={String(usd)}>{formatearUsd(usd)}</data>
      </p>
      <p className="tarjeta-variacion">
        <Variacion valor={variacion24h} />
      </p>

      {variante === 'detalle' && actualizadoEn && (
        <p className="tarjeta-meta">
          Última actualización informada por CoinGecko:{' '}
          <time dateTime={actualizadoEn.toISOString()}>{formatearFechaHora(actualizadoEn)}</time>
        </p>
      )}

      <div className="tarjeta-acciones">
        <BotonFavorita id={id} nombre={nombre} />
      </div>
    </article>
  );
}
