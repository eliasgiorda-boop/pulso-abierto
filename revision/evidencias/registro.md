# Registro de evidencia (Actividad 3)

Tomado el 19/11/2026 en el Chrome de Elías, con la aplicación corriendo en `localhost:5173` y la API real de CoinGecko. Lo tomó Claude con la extensión de Chrome, a pedido de Elías. Los valores de `localStorage` se leyeron con `localStorage.getItem('pulso-abierto-favoritas')`; no son capturas del panel de DevTools.

## Persistencia (aplicación definitiva)

| Hora | Paso | Lo que se ve | Valor guardado |
| --- | --- | --- | --- |
| 18:05:14 | Consulta sin favoritas | BTC US$ 61.927,00 · ETH US$ 1.756,77 · SOL US$ 72,79; "3 criptomonedas · 0 favoritas" | la clave no existe |
| 18:05:14 | Marco Solana en el listado (b1) | "1 favorita"; Solana marcada | `{"state":{"favoritas":["solana"]},"version":0}` |
| 18:05:19 | Recargo y consulto (b2) | "1 favorita"; Solana marcada | igual |
| 18:05:23 | Abro el detalle de Solana (b3) | botón Favorita con `aria-pressed="true"` | igual |
| 18:05:28 | La desmarco en el detalle y recargo (b4) | botón con `aria-pressed="false"` | `{"state":{"favoritas":[]},"version":0}` |

## Diagnóstico: dato guardado no admitido

| Hora | Versión | Valor escrito en `localStorage` | Lo que se ve después de recargar y consultar |
| --- | --- | --- | --- |
| 17:38:19 | Antes de la corrección (b5) | `{"state":{"favoritas":["dogecoin"]},"version":0}` | "3 criptomonedas · 1 favorita"; ningún botón marcado |
| 18:05:49 | Aplicación definitiva (b6) | el mismo | "3 criptomonedas · 0 favoritas"; ningún botón marcado |

En la aplicación definitiva, el valor viejo sigue guardado hasta el siguiente cambio de favoritas: al marcar Bitcoin quedó `{"state":{"favoritas":["bitcoin"]},"version":0}`.

En un navegador de pruebas (Playwright, precios simulados), antes de la corrección: con `"favoritas":null` la página quedaba en blanco con el error `Cannot read properties of null (reading 'length')`; con `"favoritas":"bitcoin"` el contador mostraba "7 favoritas" y al desmarcar aparecía `favoritas.filter is not a function`. Después de la corrección, en los dos casos la aplicación arranca sin favoritas.

## Foco al desmarcar con el filtro "Solo mis favoritas" (hallazgo H9)

18:05:52, aplicación definitiva: con Bitcoin como única favorita y el filtro aplicado, se desmarcó con la tecla Enter. La tarjeta salió del listado, el estado pasó a "Sin coincidencias" y el foco quedó en el título "Resultados" (`H2#titulo-resultados`) (b7).

Al terminar, la clave quedó en `{"state":{"favoritas":[]},"version":0}`.
