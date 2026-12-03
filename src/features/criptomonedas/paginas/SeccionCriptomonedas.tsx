import { useState } from 'react';
import { Outlet, useLocation, useOutletContext } from 'react-router';
import { leerSimulacion, type Simulacion } from '../servicio';
import type { CoinId, Criterios, EstadoSolicitud } from '../tipos';
import { useCotizaciones } from '../useCotizaciones';

export type ContextoCripto = {
  solicitud: EstadoSolicitud;
  criterios: Criterios;
  simulacion: Simulacion | null;
  consultar: (ids: readonly CoinId[]) => Promise<void>;
  reintentar: () => Promise<void>;
  aplicarCriterios: (criterios: Criterios) => void;
};

/**
 * Ancestro común del listado y del detalle. La consulta y los criterios se elevan hasta acá
 * (y no más arriba) para que sobrevivan al ir y volver del detalle.
 * Las favoritas no pasan por acá: están en el store global (favoritas.store.ts).
 */
export function SeccionCriptomonedas() {
  const { search } = useLocation();
  const simulacion = leerSimulacion(search);
  const { solicitud, consultar, reintentar } = useCotizaciones(simulacion);
  const [criterios, setCriterios] = useState<Criterios>({ busqueda: '', mostrar: 'todas' });

  const contexto: ContextoCripto = {
    solicitud,
    criterios,
    simulacion,
    consultar,
    reintentar,
    aplicarCriterios: setCriterios,
  };

  return <Outlet context={contexto} />;
}

export function useContextoCripto(): ContextoCripto {
  return useOutletContext<ContextoCripto>();
}
