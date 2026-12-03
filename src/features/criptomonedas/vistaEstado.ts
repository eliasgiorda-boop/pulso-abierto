// Traduce el estado de la solicitud a lo que tiene que comunicar el área de estado.
// Función pura (sin React): la usan la página de consulta y la de detalle.

import { MONEDAS } from './catalogo';
import type { EstadoSolicitud, TipoError } from './tipos';

export type VistaEstado =
  | { tipo: 'inicial' }
  | { tipo: 'cargando' }
  | { tipo: 'resultado'; cantidad: number; consultadoEn: Date; faltantes: string[] }
  | { tipo: 'vacio' }
  | { tipo: 'sin-coincidencias'; busqueda: string }
  | { tipo: 'error'; error: TipoError; mensaje: string };

type Opciones = {
  /** Cantidad que se muestra después de filtrar (en el detalle, 1). */
  cantidadVisible: number;
  /** Texto buscado, para explicar por qué no hay coincidencias. */
  busqueda?: string;
  /** Monedas que se pidieron, para avisar si el servicio no devolvió alguna. */
  pedidas?: readonly string[];
};

export function aVistaEstado(solicitud: EstadoSolicitud, opciones: Opciones): VistaEstado {
  switch (solicitud.estado) {
    case 'resultado': {
      if (opciones.cantidadVisible === 0) {
        return { tipo: 'sin-coincidencias', busqueda: opciones.busqueda ?? '' };
      }
      const recibidas = new Set(solicitud.datos.map((c) => c.id));
      const faltantes = MONEDAS.filter(
        (m) => (opciones.pedidas ?? []).includes(m.id) && !recibidas.has(m.id),
      ).map((m) => m.nombre);
      return {
        tipo: 'resultado',
        cantidad: opciones.cantidadVisible,
        consultadoEn: solicitud.consultadoEn,
        faltantes,
      };
    }
    case 'error':
      return { tipo: 'error', error: solicitud.tipo, mensaje: solicitud.mensaje };
    case 'inicial':
    case 'cargando':
    case 'vacio':
      return { tipo: solicitud.estado };
  }
}
