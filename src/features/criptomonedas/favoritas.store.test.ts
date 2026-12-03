// Diagnóstico de la consigna 6: un dato guardado que no es el esperado no debe llegar a la interfaz.
import { expect, test } from 'vitest';
import { useFavoritasStore } from './favoritas.store';

const CLAVE = 'pulso-abierto-favoritas';

async function recuperarCon(favoritas: unknown) {
  localStorage.setItem(CLAVE, JSON.stringify({ state: { favoritas }, version: 0 }));
  await useFavoritasStore.persist.rehydrate();
  return useFavoritasStore.getState().favoritas;
}

test('al recuperar descarta los identificadores que la aplicación no admite', async () => {
  expect(await recuperarCon(['dogecoin', 'solana'])).toEqual(['solana']);
});

test('si lo guardado no es una lista, arranca sin favoritas', async () => {
  expect(await recuperarCon(null)).toEqual([]);
  expect(await recuperarCon('bitcoin')).toEqual([]);
});

test('una selección válida se recupera igual que se guardó', async () => {
  expect(await recuperarCon(['bitcoin', 'ethereum'])).toEqual(['bitcoin', 'ethereum']);
});
