import { useEffect } from 'react';

/** En una SPA la página no se recarga: el título de la pestaña se actualiza en cada vista. */
export function useTituloDocumento(titulo: string): void {
  useEffect(() => {
    document.title = `${titulo} · Pulso Abierto`;
  }, [titulo]);
}
