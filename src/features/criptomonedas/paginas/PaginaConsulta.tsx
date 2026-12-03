import { useEffect, useRef } from 'react';
import { useTituloDocumento } from '../../../shared/useTituloDocumento';
import { IDS_MONEDAS } from '../catalogo';
import { ControlesConsulta } from '../componentes/ControlesConsulta';
import { EstadoOperacion } from '../componentes/EstadoOperacion';
import { ListaCriptomonedas } from '../componentes/ListaCriptomonedas';
import type { DatosConsulta } from '../esquemas';
import { useFavoritasStore } from '../favoritas.store';
import { filtrarCotizaciones } from '../listado';
import { aVistaEstado } from '../vistaEstado';
import { useContextoCripto } from './SeccionCriptomonedas';

/** Página de consulta y resultados: coordina el formulario, la solicitud y el listado. */
export function PaginaConsulta() {
  useTituloDocumento('Consulta de precios');
  const { solicitud, criterios, consultar, reintentar, aplicarCriterios } = useContextoCripto();
  // La página necesita la lista completa de favoritas para el filtro "Solo mis favoritas".
  const favoritas = useFavoritasStore((estado) => estado.favoritas);

  function manejarConsulta(datos: DatosConsulta) {
    aplicarCriterios(datos);
    void consultar(IDS_MONEDAS);
  }

  // Datos derivados: se calculan en cada renderizado, no se guardan como estado.
  const visibles =
    solicitud.estado === 'resultado'
      ? filtrarCotizaciones(solicitud.datos, criterios, favoritas)
      : [];
  const cantidad = visibles.length;
  const cantidadFavoritas = favoritas.length;

  // Si una tarjeta sale del listado y tenía el foco (pasa al desmarcar una favorita con el filtro
  // "Solo mis favoritas"), el foco quedaría perdido: se lleva al título de los resultados.
  const tituloResultados = useRef<HTMLHeadingElement>(null);
  const cantidadAnterior = useRef(cantidad);
  useEffect(() => {
    const salioUnaTarjeta = solicitud.estado === 'resultado' && cantidad < cantidadAnterior.current;
    if (salioUnaTarjeta && document.activeElement === document.body) {
      tituloResultados.current?.focus();
    }
    cantidadAnterior.current = cantidad;
  }, [cantidad, solicitud.estado]);

  const vista = aVistaEstado(solicitud, {
    cantidadVisible: cantidad,
    busqueda: criterios.busqueda,
    pedidas: IDS_MONEDAS,
  });

  return (
    <>
      <h1>Cotizaciones en dólares</h1>
      <p className="bajada">
        Precio actual de Bitcoin, Ethereum y Solana según CoinGecko, con su variación en las últimas
        24 horas.
      </p>

      <section className="panel" aria-labelledby="titulo-consulta">
        <h2 id="titulo-consulta">Consulta</h2>
        <ControlesConsulta
          valoresIniciales={criterios}
          cargando={solicitud.estado === 'cargando'}
          onConsultar={manejarConsulta}
        />
      </section>

      <section className="panel" aria-labelledby="titulo-estado">
        <h2 id="titulo-estado" className="visualmente-oculto">
          Estado de la consulta
        </h2>
        <EstadoOperacion vista={vista} onReintentar={() => void reintentar()} />
      </section>

      <section className="panel" aria-labelledby="titulo-resultados">
        <div className="panel-encabezado">
          <h2 id="titulo-resultados" ref={tituloResultados} tabIndex={-1}>
            Resultados
          </h2>
          {cantidad > 0 && (
            <p className="contador">
              {cantidad} {cantidad === 1 ? 'criptomoneda' : 'criptomonedas'} · {cantidadFavoritas}{' '}
              {cantidadFavoritas === 1 ? 'favorita' : 'favoritas'}
            </p>
          )}
        </div>
        {cantidad > 0 ? (
          <ListaCriptomonedas cotizaciones={visibles} />
        ) : (
          <p className="ayuda">Los precios aparecen acá después de una consulta con resultados.</p>
        )}
      </section>
    </>
  );
}
