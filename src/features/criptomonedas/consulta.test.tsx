// Casos B y C de la consigna: recorridos de la página de consulta con fetch simulado.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { App } from '../../app/App';
import { RESPUESTA_PRUEBA, respuestaHttp } from '../../pruebas/datos';

test('consulta de datos: carga seguida de resultado', async () => {
  // La respuesta queda pendiente hasta que la prueba la libera: así se puede ver la carga.
  let responder: (respuesta: Response) => void = () => {};
  const pendiente = new Promise<Response>((resolve) => {
    responder = resolve;
  });
  vi.stubGlobal('fetch', vi.fn().mockReturnValue(pendiente));
  const usuario = userEvent.setup();
  render(<App />);

  await usuario.click(screen.getByRole('button', { name: 'Consultar precios' }));
  expect(screen.getByRole('status')).toHaveTextContent('Cargando…');

  responder(respuestaHttp(RESPUESTA_PRUEBA));

  expect(await screen.findByText('Consulta completa: 3 resultados.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Bitcoin: ver detalle' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Ethereum: ver detalle' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Solana: ver detalle' })).toBeInTheDocument();
});

test('error y recuperación: mensaje comprensible, reintento y resultado', async () => {
  const fetchSimulado = vi
    .fn()
    .mockResolvedValueOnce(respuestaHttp({}, 500))
    .mockResolvedValueOnce(respuestaHttp(RESPUESTA_PRUEBA));
  vi.stubGlobal('fetch', fetchSimulado);
  const usuario = userEvent.setup();
  render(<App />);

  await usuario.click(screen.getByRole('button', { name: 'Consultar precios' }));

  expect(await screen.findByText('Error: no se pudieron obtener los precios.')).toBeInTheDocument();
  const reintentar = screen.getByRole('button', { name: 'Volver a intentar la consulta' });

  await usuario.click(reintentar);

  expect(await screen.findByText('Consulta completa: 3 resultados.')).toBeInTheDocument();
  expect(fetchSimulado).toHaveBeenCalledTimes(2);
});
