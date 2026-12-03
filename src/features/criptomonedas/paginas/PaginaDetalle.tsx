import { Link, useParams } from 'react-router';
import { useTituloDocumento } from '../../../shared/useTituloDocumento';
import { buscarMoneda, esCoinId, MONEDAS } from '../catalogo';
import { EstadoOperacion } from '../componentes/EstadoOperacion';
import { TarjetaCripto } from '../componentes/TarjetaCripto';
import type { CoinId } from '../tipos';
import { useCotizacionDetalle } from '../useCotizaciones';
import { aVistaEstado } from '../vistaEstado';
import { useContextoCripto } from './SeccionCriptomonedas';

/**
 * Detalle de una criptomoneda. Se reconstruye solo a partir de la URL:
 * no depende de que el listado se haya consultado antes.
 */
export function PaginaDetalle() {
  const { id } = useParams();
  if (!esCoinId(id)) return <RecursoInexistente id={id ?? ''} />;
  // key: si cambia el id, el detalle arranca de cero (sin restos de la moneda anterior).
  return <DetalleCripto key={id} id={id} />;
}

function DetalleCripto({ id }: { id: CoinId }) {
  const moneda = buscarMoneda(id);
  useTituloDocumento(`${moneda.nombre} (${moneda.simbolo})`);
  const { simulacion } = useContextoCripto();
  const { solicitud, reintentar } = useCotizacionDetalle(id, simulacion);

  const vista = aVistaEstado(solicitud, { cantidadVisible: 1, pedidas: [id] });

  return (
    <>
      <p className="miga">
        <Link to="/">← Volver a la consulta</Link>
      </p>
      <h1>
        {moneda.nombre}{' '}
        <abbr className="h1-simbolo" title={moneda.nombre}>
          {moneda.simbolo}
        </abbr>
      </h1>

      <section className="panel" aria-labelledby="titulo-estado-detalle">
        <h2 id="titulo-estado-detalle" className="visualmente-oculto">
          Estado de la consulta
        </h2>
        <EstadoOperacion vista={vista} onReintentar={reintentar} />
      </section>

      {solicitud.estado === 'resultado' && solicitud.datos[0] && (
        <TarjetaCripto cotizacion={solicitud.datos[0]} variante="detalle" />
      )}

      <nav className="panel" aria-labelledby="titulo-otras">
        <h2 id="titulo-otras">Otras criptomonedas</h2>
        <ul className="lista-enlaces">
          {MONEDAS.filter((m) => m.id !== id).map((m) => (
            <li key={m.id}>
              <Link to={`/criptomonedas/${m.id}`}>
                {m.nombre} ({m.simbolo})
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

/** El id de la URL no corresponde a ninguna criptomoneda admitida (no es lo mismo que una ruta inexistente). */
function RecursoInexistente({ id }: { id: string }) {
  useTituloDocumento('Criptomoneda no encontrada');
  return (
    <section className="panel" aria-labelledby="titulo-inexistente">
      <p className="codigo-terminal" aria-hidden="true">
        RECURSO NO ENCONTRADO
      </p>
      <h1 id="titulo-inexistente">Criptomoneda no encontrada</h1>
      <p>“{id}” no es una de las criptomonedas que consulta Pulso Abierto. Las disponibles son:</p>
      <ul className="lista-enlaces">
        {MONEDAS.map((m) => (
          <li key={m.id}>
            <Link to={`/criptomonedas/${m.id}`}>
              {m.nombre} ({m.simbolo})
            </Link>
          </li>
        ))}
      </ul>
      <p>
        <Link to="/">Volver a la consulta</Link>
      </p>
    </section>
  );
}
