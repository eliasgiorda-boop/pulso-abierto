import { BrowserRouter, Route, Routes } from 'react-router';
import { Layout } from './Layout';
import { SeccionCriptomonedas } from '../features/criptomonedas/paginas/SeccionCriptomonedas';
import { PaginaConsulta } from '../features/criptomonedas/paginas/PaginaConsulta';
import { PaginaDetalle } from '../features/criptomonedas/paginas/PaginaDetalle';
import { PaginaNoEncontrada } from '../shared/PaginaNoEncontrada';

/** Estructura de navegación: todas las rutas de la aplicación en un solo lugar. */
export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route element={<SeccionCriptomonedas />}>
            <Route index element={<PaginaConsulta />} />
            <Route path="criptomonedas/:id" element={<PaginaDetalle />} />
          </Route>
          <Route path="*" element={<PaginaNoEncontrada />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
