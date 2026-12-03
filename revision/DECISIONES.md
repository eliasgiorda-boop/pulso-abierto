# Registro de decisiones (Actividad 3)

## Criterio de alcance

El 12/11/2026, en clase, el profesor revisó un ejercicio de favoritas con Zustand (Weather City) hecho con la misma IA y marcó que tenía sobreingeniería: `version`, `partialize` y `merge` sin que el alcance los pidiera. Elías tomó eso como criterio para esta actividad: el store arranca con el mínimo que pide la consigna y cada agregado tiene que responder a un requisito o a un problema comprobado.

## Iteración 1: diagnóstico del dato guardado (consigna 6)

Al probar la persistencia, Claude encontró que un dato guardado distinto del esperado llegaba a la interfaz sin revisión. Elías le pidió que lo reprodujera en su Chrome, con la API real.

- Reproducción: en `localStorage`, la clave `pulso-abierto-favoritas` con el valor `{"state":{"favoritas":["dogecoin"]},"version":0}`. Al recargar y consultar, el contador mostró "3 criptomonedas · 1 favorita" con ninguna tarjeta marcada.
- Propuestas de Claude, presentadas como hipótesis: A, revisar al recuperar con `merge` y `esCoinId`; B, `version` y `migrate`; C, contar solo las favoritas válidas en la página.
- Decisión de Elías: **A**. B y C descartadas.
- Cambio: `favoritas.store.ts`, función `leerFavoritasGuardadas` y opción `merge`. Pruebas: `favoritas.store.test.ts`.

## Iteración 2: revisión independiente con IA

Revisor: agente con Claude Sonnet, distinto del modelo que generó el código, sin contexto previo y sin permiso para editar. Prompt: `PROMPT_REVISION.md`. Informe: `INFORME_REVISION.md`. Veredicto: aprobado con observaciones, sin bloqueantes y sin regresiones. Claude presentó cada hallazgo con una recomendación; decisiones de Elías:

| Hallazgo | Recomendación de Claude | Decisión de Elías | Cambio |
| --- | --- | --- | --- |
| H1 Ninguna prueba automática marca, recarga y ve la favorita | Aceptar | Aceptado | Prueba de Playwright en `tests/7-datos-rutas.spec.ts` |
| H2 El README cita documentos que no existían | Aceptar | Aceptado | Se agregaron este registro, la evidencia y `registro-uso-ia.pdf` |
| H3 `merge` no quita identificadores repetidos | Rechazar | Rechazado | Solo ocurre con un dato editado a mano; sería defensa no pedida |
| H4 Agregar `partialize` | Rechazar | Rechazado, con reservas ("no me convence del todo") | La consigna indica que no hace falta si el store solo tiene favoritas |
| H5 La prueba de listado y detalle monta dos tarjetas juntas | Rechazar | Rechazado | El cambio de página real lo cubre Playwright |
| H6 `merge` solo se justifica con el diagnóstico adjunto | Aceptar | Aceptado | El diagnóstico está en el informe técnico y en la iteración 1 |
| H7 `URLSearchParams` no lo pide la consigna | Mantener | Se mantiene | Lo indica el Módulo 3; funcionó contra CoinGecko real en el Chrome de Elías |
| H8 Una corrida de Playwright del revisor falló | Sin acción | Sin acción | Claude usó el mismo puerto a la vez; se repitió la corrida sin fallas |
| H9 Se pierde el foco al desmarcar con el filtro "Solo mis favoritas" | Documentar como limitación | **Corregir** (contra la recomendación) | `PaginaConsulta.tsx`: el foco pasa al título "Resultados"; prueba en `tests/2-teclado-lector.spec.ts` |
| H10 El contador no se anuncia al lector de pantalla | Rechazar | Rechazado | El botón ya anuncia su cambio con `aria-pressed`; sería un anuncio doble |
| H11 En el detalle no se puede marcar si la consulta falla | Rechazar | Rechazado | Cambio de diseño no pedido; con el reintento el botón vuelve |

Motivo de Elías en H9: es un problema real de teclado, corresponde corregirlo por criterio profesional y puede pedirlo el Módulo 4.

Resultado después de los cambios: tipos, ESLint, formato y build sin errores; 9 de 9 pruebas de Vitest; 48 de 48 pruebas de Playwright.
