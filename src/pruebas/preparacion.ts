// Se ejecuta antes de cada archivo de pruebas de Vitest.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { useFavoritasStore } from '../features/criptomonedas/favoritas.store';

// Cada prueba arranca limpia: sin componentes montados, sin favoritas y sin fetch simulado.
afterEach(() => {
  cleanup();
  useFavoritasStore.setState({ favoritas: [] });
  localStorage.clear();
  vi.unstubAllGlobals();
});
