// Caso A de la consigna: marcar y desmarcar una favorita, comprobando lo que se ve.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { expect, test } from 'vitest';
import { TarjetaCripto } from './componentes/TarjetaCripto';
import type { Cotizacion } from './tipos';

// Dato de PRUEBA (no es una cotización real).
const BITCOIN: Cotizacion = {
  id: 'bitcoin',
  nombre: 'Bitcoin',
  simbolo: 'BTC',
  usd: 83244.12,
  variacion24h: 1.2345,
  actualizadoEn: null,
};

test('una persona marca y desmarca una criptomoneda como favorita', async () => {
  const usuario = userEvent.setup();
  render(
    <MemoryRouter>
      <TarjetaCripto cotizacion={BITCOIN} />
    </MemoryRouter>,
  );

  const boton = screen.getByRole('button', { name: 'Favorita: Bitcoin' });
  expect(boton).toHaveAttribute('aria-pressed', 'false');

  await usuario.click(boton);
  expect(boton).toHaveAttribute('aria-pressed', 'true');

  await usuario.click(boton);
  expect(boton).toHaveAttribute('aria-pressed', 'false');
});

test('la favorita marcada en el listado aparece marcada en el detalle', async () => {
  const usuario = userEvent.setup();
  render(
    <MemoryRouter>
      <TarjetaCripto cotizacion={BITCOIN} />
      <TarjetaCripto cotizacion={BITCOIN} variante="detalle" />
    </MemoryRouter>,
  );

  const [enListado, enDetalle] = screen.getAllByRole('button', { name: 'Favorita: Bitcoin' });
  await usuario.click(enListado!);

  expect(enDetalle).toHaveAttribute('aria-pressed', 'true');
});
