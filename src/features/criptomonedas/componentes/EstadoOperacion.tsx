import { useRef } from 'react';
import { formatearFechaHora } from '../../../shared/formato';
import type { TipoError } from '../tipos';
import type { VistaEstado } from '../vistaEstado';

const PISTAS_ERROR: Record<TipoError, string> = {
  red: 'Revisá tu conexión a internet y volvé a intentar.',
  demora: 'Puede ser una demora momentánea. Volvé a intentar en unos segundos.',
  limite:
    'El servicio público limita la cantidad de consultas. Esperá un minuto antes de reintentar.',
  http: 'El servicio no está disponible en este momento. Volvé a intentar en unos minutos.',
  formato: 'El servicio devolvió datos inesperados. Volvé a intentar más tarde.',
  inesperado: 'Volvé a intentar. Si el problema sigue, recargá la página.',
};

function mensaje(vista: VistaEstado): { titulo: string; detalle: string } {
  switch (vista.tipo) {
    case 'inicial':
      return {
        titulo: 'Todavía no hiciste ninguna consulta.',
        detalle: 'Elegí qué mostrar y presioná “Consultar precios”.',
      };
    case 'cargando':
      return { titulo: 'Cargando…', detalle: 'Consultando los precios a CoinGecko.' };
    case 'resultado':
      return {
        titulo: `Consulta completa: ${vista.cantidad} ${vista.cantidad === 1 ? 'resultado' : 'resultados'}.`,
        detalle:
          `Datos consultados el ${formatearFechaHora(vista.consultadoEn)}` +
          (vista.faltantes.length > 0
            ? `. El servicio no devolvió datos de: ${vista.faltantes.join(', ')}.`
            : ''),
      };
    case 'vacio':
      return {
        titulo: 'Sin datos.',
        detalle: 'La consulta se hizo correctamente, pero el servicio no devolvió precios.',
      };
    case 'sin-coincidencias':
      return {
        titulo: 'Sin coincidencias.',
        detalle: vista.busqueda
          ? `Ninguna criptomoneda coincide con “${vista.busqueda}” y el filtro elegido. Probá con otro nombre o con “Mostrar: Todas”.`
          : 'Ninguna criptomoneda cumple el filtro elegido. Probá con “Mostrar: Todas”.',
      };
    case 'error':
      return {
        titulo: 'Error: no se pudieron obtener los precios.',
        detalle: `${vista.mensaje} ${PISTAS_ERROR[vista.error]}`,
      };
  }
}

type EstadoOperacionProps = {
  vista: VistaEstado;
  onReintentar: () => void;
};

/** Comunica el estado de la operación con texto e ícono (no solo color) en una región viva. */
export function EstadoOperacion({ vista, onReintentar }: EstadoOperacionProps) {
  const region = useRef<HTMLDivElement>(null);
  const { titulo, detalle } = mensaje(vista);

  function reintentar() {
    // El botón desaparece durante la carga: el foco pasa al área de estado para no perderse.
    region.current?.focus();
    onReintentar();
  }

  return (
    <div className="estado-contenedor">
      {/* La región existe siempre: así el lector de pantalla anuncia cada cambio de texto. */}
      <div
        ref={region}
        className="estado"
        data-estado={vista.tipo}
        role="status"
        aria-live="polite"
        tabIndex={-1}
      >
        <span className="estado-icono" aria-hidden="true" />
        <p className="estado-texto">
          <strong>{titulo}</strong> {detalle}
        </p>
      </div>
      {vista.tipo === 'error' && (
        <button type="button" className="boton boton-secundario" onClick={reintentar}>
          Volver a intentar la consulta
        </button>
      )}
    </div>
  );
}
