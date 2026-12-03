// Hooks que coordinan la información externa: cuándo pedir, qué estado mostrar
// y cómo descartar respuestas que dejaron de ser pertinentes.

import { useCallback, useEffect, useRef, useState } from 'react';
import { ErrorApi, esCancelacion, obtenerCotizaciones, type Simulacion } from './servicio';
import type { CoinId, Cotizacion, EstadoSolicitud } from './tipos';

/** Una respuesta correcta puede traer datos o venir vacía: son dos estados distintos. */
function aEstadoResultado(datos: Cotizacion[]): EstadoSolicitud {
  return datos.length > 0
    ? { estado: 'resultado', datos, consultadoEn: new Date() }
    : { estado: 'vacio' };
}

function aEstadoError(error: unknown): EstadoSolicitud {
  if (error instanceof ErrorApi) {
    return { estado: 'error', tipo: error.tipo, mensaje: error.message };
  }
  console.error(error);
  return { estado: 'error', tipo: 'inesperado', mensaje: 'Ocurrió un error inesperado.' };
}

/**
 * Consulta iniciada por una acción de la persona (enviar el formulario o reintentar).
 * La consulta se dispara desde el controlador del evento, no desde un efecto.
 */
export function useCotizaciones(simulacion: Simulacion | null) {
  const [solicitud, setSolicitud] = useState<EstadoSolicitud>({ estado: 'inicial' });
  const controladorActual = useRef<AbortController | null>(null);
  const ultimaConsulta = useRef<readonly CoinId[]>([]);

  const consultar = useCallback(
    async (ids: readonly CoinId[]) => {
      // Si había una consulta en curso, se cancela: su respuesta ya no corresponde.
      controladorActual.current?.abort();
      const controlador = new AbortController();
      controladorActual.current = controlador;
      ultimaConsulta.current = ids;

      setSolicitud({ estado: 'cargando' });
      try {
        const datos = await obtenerCotizaciones(ids, controlador.signal, simulacion);
        if (controlador.signal.aborted) return;
        setSolicitud(aEstadoResultado(datos));
      } catch (error) {
        if (controlador.signal.aborted || esCancelacion(error)) return;
        setSolicitud(aEstadoError(error));
      }
    },
    [simulacion],
  );

  const reintentar = useCallback(() => consultar(ultimaConsulta.current), [consultar]);

  // Al desmontar, se cancela cualquier consulta pendiente.
  useEffect(() => () => controladorActual.current?.abort(), []);

  return { solicitud, consultar, reintentar };
}

/**
 * Consulta sincronizada con la URL: el detalle se pide cada vez que cambia el id.
 * Acá sí corresponde un efecto, porque se sincroniza con un sistema externo (la API)
 * a partir de un valor reactivo (el parámetro de ruta).
 */
export function useCotizacionDetalle(id: CoinId, simulacion: Simulacion | null) {
  const [resultado, setResultado] = useState<{ clave: string; solicitud: EstadoSolicitud } | null>(
    null,
  );
  const [intento, setIntento] = useState(0);
  const clave = `${id}#${intento}`;

  useEffect(() => {
    const controlador = new AbortController();
    obtenerCotizaciones([id], controlador.signal, simulacion)
      .then((datos) => {
        setResultado({ clave, solicitud: aEstadoResultado(datos) });
      })
      .catch((error: unknown) => {
        if (controlador.signal.aborted || esCancelacion(error)) return;
        setResultado({ clave, solicitud: aEstadoError(error) });
      });
    // Limpieza: si cambia el id (o se sale de la página) antes de que llegue la respuesta,
    // la solicitud anterior se cancela y no puede pisar el contenido actual.
    return () => controlador.abort();
  }, [id, clave, simulacion]);

  // Dato derivado: si el resultado guardado no corresponde al id e intento actuales, está cargando.
  const solicitud: EstadoSolicitud =
    resultado && resultado.clave === clave ? resultado.solicitud : { estado: 'cargando' };

  const reintentar = useCallback(() => setIntento((previo) => previo + 1), []);

  return { solicitud, reintentar };
}
