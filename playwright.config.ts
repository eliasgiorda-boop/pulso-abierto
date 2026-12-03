import { defineConfig, devices } from '@playwright/test';

/**
 * Pruebas de comportamiento organizadas en 8 categorías (una spec por categoría).
 * Corren contra el build de producción (`vite preview`) con las respuestas de CoinGecko
 * interceptadas: los precios de las pruebas son datos de prueba, no cotizaciones reales.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
