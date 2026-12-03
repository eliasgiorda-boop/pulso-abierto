import { Link } from 'react-router';
import { useTituloDocumento } from './useTituloDocumento';

/** Dirección que no coincide con ninguna ruta de la aplicación. */
export function PaginaNoEncontrada() {
  useTituloDocumento('Página no encontrada');
  return (
    <section className="panel" aria-labelledby="titulo-404">
      <p className="codigo-terminal" aria-hidden="true">
        ERROR 404
      </p>
      <h1 id="titulo-404">Esta página no existe</h1>
      <p>La dirección que abriste no corresponde a ninguna sección de Pulso Abierto.</p>
      <p>
        <Link to="/">Volver a la consulta de precios</Link>
      </p>
    </section>
  );
}
