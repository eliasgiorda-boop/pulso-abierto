import { useEffect, useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { Logo } from '../shared/Logo';

/** Regiones persistentes: encabezado, contenido principal y pie. */
export function Layout() {
  const { pathname } = useLocation();
  const principal = useRef<HTMLElement>(null);
  const rutaAnterior = useRef<string | null>(null);

  // Al cambiar de página no hay recarga: se mueve el foco al contenido nuevo
  // para que el teclado y el lector de pantalla registren el cambio.
  // Se compara con la ruta anterior (y no con una marca de "primera carga") para que
  // la doble ejecución de efectos de StrictMode en desarrollo no mueva el foco al abrir.
  useEffect(() => {
    if (rutaAnterior.current !== null && rutaAnterior.current !== pathname) {
      principal.current?.focus();
    }
    rutaAnterior.current = pathname;
  }, [pathname]);

  return (
    <>
      <a className="saltar" href="#contenido">
        Saltar al contenido principal
      </a>
      <header className="barra">
        <div className="contenedor barra-interior">
          <Link to="/" className="marca">
            <Logo />
            <span>Pulso Abierto</span>
          </Link>
          <p className="barra-lema">Precios en USD de Bitcoin, Ethereum y Solana</p>
        </div>
      </header>

      <main id="contenido" className="contenedor principal" ref={principal} tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="pie">
        <div className="contenedor pie-grilla">
          <div className="pie-marca">
            <p className="marca marca-pie">
              <Logo tamano={24} />
              <span>Pulso Abierto</span>
            </p>
            <p>Cotizaciones en dólares de tres criptomonedas, consultadas en el momento.</p>
          </div>

          <section aria-labelledby="pie-datos">
            <h2 id="pie-datos" className="pie-titulo">
              Datos
            </h2>
            <ul className="pie-lista">
              <li>
                Fuente:{' '}
                <a href="https://www.coingecko.com/" rel="noopener noreferrer" target="_blank">
                  CoinGecko
                  <span className="visualmente-oculto"> (se abre en una pestaña nueva)</span>
                </a>
              </li>
              <li>
                Endpoint público <code>/api/v3/simple/price</code>
              </li>
              <li>Precios y variaciones referenciales</li>
            </ul>
          </section>

          <section aria-labelledby="pie-proyecto">
            <h2 id="pie-proyecto" className="pie-titulo">
              Proyecto
            </h2>
            <ul className="pie-lista">
              <li>Programación Web · Módulo 4</li>
              <li>React, TypeScript, Vite y Zustand</li>
              <li>Elías Giorda</li>
            </ul>
          </section>
        </div>
        <div className="contenedor pie-legal">
          <p>La información es solo de referencia y no constituye asesoramiento financiero.</p>
        </div>
      </footer>
    </>
  );
}
