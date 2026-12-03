# Registro de verificación (Actividad 4)

Tomado el 3/12/2026 en el Chrome de Elías, sobre la aplicación publicada en https://pulso-abierto-tau.vercel.app, con la API real de CoinGecko. Lo tomó Claude con la extensión de Chrome, a pedido de Elías. Los valores se leyeron de la página por código; las capturas están en esta carpeta.

## Configuración en Vercel (captura 1)

Repositorio `eliasgiorda-boop/pulso-abierto`, rama `main`. Preset Vite, comando de build `npm run build`, directorio de salida `dist`. Sin variables de entorno. La app de Vercel en GitHub tiene acceso solo a este repositorio.

## Diagnóstico: 404 al abrir una ruta de detalle

| Hora | Versión | Acción | Resultado |
| --- | --- | --- | --- |
| 00:59 | Primer despliegue (commit 72e595a) | Abrir directamente `/criptomonedas/solana` | Página de Vercel `404: NOT_FOUND` (captura 2) |
| 01:00 | La misma | Abrir `/`, consultar y entrar a Solana desde el listado | Funciona: "Consulta completa: 1 resultado", US$ 71,14 |
| 01:01 | Segundo despliegue (commit bdda8e8, con `vercel.json`) | Abrir directamente `/criptomonedas/solana` | Funciona: "Solana (SOL) · Pulso Abierto", US$ 71,14 |

## Comprobación de la versión publicada (segundo despliegue)

| Hora | Comprobación | Resultado |
| --- | --- | --- |
| 01:02 | Consulta de precios | "Consulta completa: 3 resultados". BTC US$ 59.309,00 · ETH US$ 1.661,69 · SOL US$ 71,19 |
| 01:02 | Marcar Solana como favorita en el listado | "3 criptomonedas · 1 favorita"; guardado: `{"state":{"favoritas":["solana"]},"version":0}` |
| 01:02 | Ir al detalle desde el listado | Botón Favorita marcado (`aria-pressed="true"`) |
| 01:02 | Recargar la ruta de detalle | Carga, sigue marcada, mismo valor guardado (captura 3) |
| 01:02 | Ruta inexistente (`/ruta-que-no-existe`) | Página propia "Esta página no existe" |
| 01:02 | Formulario con una sola letra | Error junto al campo: "Escribí al menos 2 letras, o dejá el campo vacío para ver las tres criptomonedas." |
| 01:02 | Formulario con "sol" | "Consulta completa: 1 resultado"; Solana sigue marcada |
| 01:03 | Recargar el listado y consultar (escritorio) | 3 resultados, Solana marcada (captura 4) |
| 01:03 | Vista móvil, 390 px de ancho | Tarjetas en una columna, sin desplazamiento horizontal (captura 5) |
| 01:03 | Consola del navegador | Sin errores |

## Comprobación en un teléfono

3/12/2026, 01:21, captura 6, tomada por Elías en su teléfono sobre la URL publicada: búsqueda "BTC", "Consulta completa: 1 resultado", Bitcoin US$ 59.148,00. El formulario, el estado y la tarjeta ocupan una columna y entran en el ancho de la pantalla.

Antes de esa prueba, la vista móvil se había comprobado cargando la aplicación publicada en un marco de 390 px de ancho dentro de la misma pestaña, porque la ventana del navegador no se pudo achicar (captura 5).
