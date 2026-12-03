# Informe de revisión independiente (Actividad 3)

Proyecto: `/home/claude/api3/pulso-abierto` (v3.0.0). Comparado con `/home/claude/api2/pulso-abierto`. Revisor sin contexto previo; no se modificó ningún archivo del proyecto salvo este informe (ver "Efectos colaterales" al final).

## Veredicto

**Aprobado con observaciones.** La consigna se cumple en todos sus puntos verificables. No encontré hallazgos bloqueantes. Los cinco comandos obligatorios pasan, las 9 pruebas de Vitest pasan y las 46 de Playwright también (en la segunda y tercera corrida; ver H8 sobre la primera). La evolución es acotada: 9 archivos de la Actividad 2 cambiaron (diferencias vía `diff -r`) y todos los cambios tienen que ver con favoritas, pruebas o el pie de página.

Lo más relevante a corregir:

- **H1 (importante):** las pruebas no cubren la persistencia con un recorrido real (marcar, recargar, ver). La única verificación de recarga es manual y consta solo en el README.
- **H2 (importante):** el README remite a archivos que no existen en el proyecto (`revision/DECISIONES.md`, `registro-uso-ia.pdf`, evidencias).
- **H3 (menor):** `merge` no elimina duplicados de lo guardado y el contador los cuenta.

## A. Tabla de la consigna

| # | Requisito | Veredicto | Evidencia |
|---|---|---|---|
| A1 | Clasificación del estado, sin llevar al global lo que no corresponde | **Cumple** | Texto del formulario: local en `componentes/ControlesConsulta.tsx:24-26`. Criterios y solicitud: compartidos en `paginas/SeccionCriptomonedas.tsx:24-25`, ancestro común de listado y detalle. Carga y error: dentro de `EstadoSolicitud` (`tipos.ts:29-34`), no persistidos. Colección visible y cantidades: derivadas en cada render (`PaginaConsulta.tsx:24-30`). Favoritas: global (`favoritas.store.ts`), la única pieza que usan dos páginas y debe sobrevivir a la recarga. La solicitud no pasó al store. |
| A2 | Zustand tipado, colección de ids, acción alternar | **Cumple** | `favoritas.store.ts:9-14` (tipo `FavoritasStore`, `favoritas: CoinId[]`, `alternarFavorita`). |
| A2 | Actualización inmutable | **Cumple** | `favoritas.store.ts:31-36`: `filter` y propagación, sin `push`. |
| A2 | Integrado en listado y detalle; cambio reflejado en ambas vistas | **Cumple** | `TarjetaCripto` y `BotonFavorita` leen el store directo (`TarjetaCripto.tsx:18`, `BotonFavorita.tsx:17-18`); `ListaCriptomonedas` y `PaginaDetalle` ya no pasan props de favoritas (diff contra A2). Solo el e2e `tests/7-datos-rutas.spec.ts:16-32` cubre el cambio de vista real. |
| A2 | Selectores, cada componente lee solo lo que necesita | **Cumple** | `BotonFavorita.tsx:17` y `TarjetaCripto.tsx:18` seleccionan un booleano (`includes(id)`), sin objetos nuevos por render. `PaginaConsulta.tsx:17` selecciona el arreglo completo, justificado porque el filtro "Solo mis favoritas" lo necesita. Referencia estable mientras no cambie el store. |
| A2 | Cantidad derivada, no guardada | **Cumple** | `PaginaConsulta.tsx:30`: `favoritas.length`. El store no guarda ningún contador. |
| A3 | `fetch`, `response.ok`, JSON, tipos, transformación en el servicio | **Cumple** | `servicio.ts:103`, `:114-119`, `:123`, `:132-136`, `aCotizaciones` en `:47-61`. Zod valida y no hay `as` sobre datos externos (el e2e `tests/8-tipos.spec.ts:49` lo vigila). |
| A3 | Presentación sin conocer la URL | **Cumple** | `ENDPOINT` solo en `servicio.ts:8`. El pie (`Layout.tsx:58,64`) nombra CoinGecko y el endpoint como texto informativo, no los usa para pedir datos. |
| A3 | Carga, resultado, ausencia, error con reintento | **Cumple** | `vistaEstado.ts` + `EstadoOperacion.tsx:16-52,86-90`. |
| A3 | Estrategia contra respuestas obsoletas | **Cumple** | `AbortController` y comprobación de `aborted` en `useCotizaciones.ts:28-45` y `:70-88` (clave por id e intento). El e2e de `tests/7-datos-rutas.spec.ts:53,66` lo ejercita. |
| A4 | Favoritos se conservan al recargar; no se guarda carga ni error | **Cumple (con reservas)** | `persist` con clave `pulso-abierto-favoritas` (`favoritas.store.ts:27,40`). El store solo contiene `favoritas` y una función (no serializable), por lo que se guarda únicamente la lista. Reservas: ver H1 (sin prueba automática de la recarga) y H4 (`partialize` implícito). |
| A5-A | Prueba de favoritas: marcar, desmarcar, visible | **Cumple** | `favoritas.test.tsx:19-35`: rol `button`, nombre accesible, `aria-pressed`, `user-event`. |
| A5-B | Prueba de consulta: carga y resultado | **Cumple** | `consulta.test.tsx:8-27`: promesa controlada para observar "Cargando…" y luego el resultado; consultas por rol. |
| A5-C | Prueba de error y reintento | **Cumple** | `consulta.test.tsx:29-47`: 500 y reintento con recuperación. |
| A5-D | Prueba del servicio: éxito, `ok: false`, forma | **Cumple** | `servicio.test.ts:8-50`: éxito con `toEqual` de la forma y la URL, y rechazo `ErrorApi` de tipo `http`. |
| A5 | Consultas por rol/etiqueta, user-event, sin variables internas, sin red real | **Cumple** | Solo `getByRole` y `findByText` (esta última sobre texto visible). `vi.stubGlobal('fetch')` en cada prueba, con `unstubAllGlobals` en `src/pruebas/preparacion.ts:12`. |

### ¿Cada prueba comprueba lo que dice?

- `favoritas.test.tsx` test 1: sí, pero solo observa `aria-pressed`. No comprueba la estrella llena, la clase `tarjeta-favorita` ni el contador "N favoritas".
- `favoritas.test.tsx` test 2 (nombre: "aparece marcada en el detalle"): **parcial**. Monta una tarjeta de resumen y una de detalle en la misma pantalla, sin pasar por las rutas. Prueba que ambas leen el mismo store, no el cambio de vista real. Ver H5.
- `consulta.test.tsx` B y C: sí. La de error comprueba `toHaveBeenCalledTimes(2)`, correcto.
- `servicio.test.ts`: sí. Pide solo dos de las tres monedas de `RESPUESTA_PRUEBA`, así que también verifica el filtrado por `ids`.
- `favoritas.store.test.ts`: comprueba lo que dice (descarte de ids inválidos, valores no lista, ida y vuelta válida). No está pedida por la consigna (ver H6).

## B. Alcance

Lo que sobra o no está pedido por la consigna:

1. `merge` con validación de lo guardado (`favoritas.store.ts:16-24,42`) y su archivo de pruebas `favoritas.store.test.ts`. Tiene justificación a la vista (el comentario y el README dicen que sale de un diagnóstico), pero la consigna no lo pide. Ver H6.
2. Cambio de `servicio.ts:88-95`: se reemplazó la construcción manual de la query por `URLSearchParams`. No tiene relación con las responsabilidades nuevas. Ver H7.
3. `jest-dom` como devDependency adicional: razonable (`toBeInTheDocument`, `toHaveAttribute`), solo se usa para afirmaciones. Sin objeción.
4. Pruebas Playwright (46) y simulación `?simular=` siguen de la Actividad 2; no son nuevas ni problemáticas aquí. El código de simulación sigue en el bundle de producción (el propio README lo reconoce).

Dependencias nuevas: `zustand`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`. Todas justificadas. `@testing-library/dom` entra como peer automática (`package-lock.json:901`) sin figurar en `package.json`; funciona con npm 7+ pero conviene saberlo.

Lo que falta:
- Prueba automática de persistencia con recarga (H1).
- Evidencias y documentos citados por el README (H2).
- No hay prueba del contador derivado ni del filtro "Solo mis favoritas" en Vitest (cubierto parcialmente por `tests/4-formularios.spec.ts:58`).

## C. Revisión de código generado por IA

- Estado duplicado o derivable: ninguno. La cantidad de favoritas y la colección visible se calculan en el render.
- Mutaciones: ninguna (ver A2).
- Selectores con objetos nuevos por render: ninguno. Todos devuelven un booleano, una función o la referencia estable del arreglo.
- Efectos innecesarios: ninguno nuevo. Los dos efectos de la Actividad 2 siguen siendo de sincronización externa y están comentados.
- Responsabilidades mezcladas: no hay. El servicio no toca React; la presentación no conoce la URL. La única duplicación es que `TarjetaCripto` y `BotonFavorita` suscriben ambos a `esFavorita` (clase de la tarjeta y estado del botón). Es barato y evita pasar props; solo una observación.
- `any` / `as` sobre datos externos: ninguno en `src` (eslint pasa y `no-explicit-any` es error). Los `as` que existen son de tipo estructural en el doble de prueba `respuestaHttp` (`src/pruebas/datos.ts:14`, `as Response`) y `Object.keys(...) as [Mostrar, ...Mostrar[]]` (`esquemas.ts:18`); ninguno sobre datos externos. El filtrado de lo guardado usa un type guard (`esCoinId`), correcto.
- Accesibilidad: el botón es un `<button type="button">` con `aria-pressed` y nombre accesible "Favorita: Bitcoin" (texto fijo, sin cambiar el nombre según el estado, bien razonado en el comentario). El estado no depende solo del color (estrella llena/vacía). Hay `:focus-visible` global (`estilos.css:101`). Ver H9 y H10.
- CSS: hoja externa (`index.html`/`estilos.css`); el e2e `tests/8-tipos.spec.ts:33` lo comprueba y `src/estilos.css` es idéntico al de la Actividad 2.

## D. Regresiones respecto de la Actividad 2

`diff -r` entre ambas versiones: cambian `Layout.tsx` (solo texto del pie), `BotonFavorita`, `TarjetaCripto`, `ListaCriptomonedas`, `PaginaConsulta`, `PaginaDetalle`, `SeccionCriptomonedas`, `servicio.ts` y `vite.config.ts`. Sin cambios en `estilos.css`. Se ejecutaron los 46 e2e de la Actividad 2 contra el build nuevo y pasan.

Cambios de comportamiento observables:
- Las favoritas ahora persisten entre recargas y entre pestañas nuevas (pedido por la consigna).
- La URL pedida a CoinGecko cambió de forma: antes `ids=bitcoin,ethereum,...` con comas literales; ahora `URLSearchParams` las codifica como `%2C` (H7). No lo pidió la consigna.

No encontré pérdidas funcionales.

## Hallazgos

### H1. Sin prueba automática de que las favoritas sobreviven a la recarga (importante)
**Evidencia:** `grep -n -i "favorit\|reload\|localStorage" tests/*.ts` solo encuentra `reload` en `tests/7-datos-rutas.spec.ts:38`, que recarga el detalle sin favoritas. En Vitest, `favoritas.store.test.ts:7-11` escribe a mano el JSON en `localStorage` y llama `rehydrate()`; nunca marca una favorita por la interfaz ni verifica que se haya escrito en `localStorage`. La verificación real de persistencia figura solo en el README (`README.md:134`, "se comprobaron en el Chrome del alumno ... 19/11/2026"), y eso es **NO VERIFICADO** por mí: no hay evidencia en `revision/`.
**Riesgo:** si alguien cambia el nombre de la clave, agrega `partialize` o quita `persist`, el flujo marcar-recargar-ver puede romperse sin que falle ninguna prueba. La consigna pide expresamente que se conserven.
**Propuesta:** (a) en Vitest: marcar con `user-event`, comprobar que `localStorage.getItem('pulso-abierto-favoritas')` contiene el id y que tras `useFavoritasStore.persist.rehydrate()` el botón sigue con `aria-pressed="true"`; o (b) un e2e que marque, ejecute `page.reload()` y compruebe `aria-pressed`.

### H2. El README y los comentarios citan archivos que no existen (importante)
**Evidencia:** `README.md:127` ("ver `revision/DECISIONES.md`"), `README.md:136-139` ("Ver `revision/`: prompt e informe..., registro de decisiones, salida de las pruebas y evidencia...", "Ver `registro-uso-ia.pdf`"). `ls revision` solo muestra `PROMPT_REVISION.md` (más este informe); `registro-uso-ia.pdf` no está en el proyecto (sí está en `api2`). Además, `favoritas.store.test.ts:1` dice "Diagnóstico de la consigna 6", sin que se explique de qué diagnóstico ni consigna se trata.
**Propuesta:** crear los documentos citados o quitar las referencias antes de entregar. Reescribir el encabezado de la prueba para que se entienda solo.

### H3. `merge` no elimina duplicados (menor)
**Evidencia:** `favoritas.store.ts:23`: `favoritas.filter(esCoinId)` conserva repetidos. Por razonamiento (no ejecutado): con `localStorage` = `["solana","solana"]`, `favoritas.length` es 2 (contador "2 favoritas" con una sola moneda marcada) y `alternarFavorita` quita ambas copias por usar `filter`. Es un caso de dato manipulado, pero el `merge` existe justamente para blindar eso.
**Propuesta:** `[...new Set(favoritas.filter(esCoinId))]` y un caso en `favoritas.store.test.ts`.

### H4. `persist` sin `partialize` (sugerencia)
**Evidencia:** `favoritas.store.ts:38-43`. Hoy el store solo tiene `favoritas` y una función, así que solo se guarda la lista (cumple "no se guarda carga ni error"). Si más adelante se añade otro campo al store, se persistirá sin avisar. El comentario del archivo lo reconoce.
**Propuesta:** `partialize: (estado) => ({ favoritas: estado.favoritas })`, que deja explícita la regla de la consigna.

### H5. La prueba "listado → detalle" no recorre las rutas (menor)
**Evidencia:** `favoritas.test.tsx:37-50`. Dos tarjetas en el mismo `MemoryRouter` sin navegación. Comprueba que ambas variantes comparten el store, pero el título de la prueba promete más ("la favorita marcada en el listado aparece marcada en el detalle").
**Propuesta:** renderizar `<App />` con fetch simulado, marcar en el listado, entrar al detalle y comprobar `aria-pressed`; o renombrar la prueba ("las dos variantes de la tarjeta comparten el estado").

### H6. Pruebas y opción de `merge` no pedidas por la consigna (sugerencia)
**Evidencia:** `favoritas.store.ts:16-24,42`, `favoritas.store.test.ts` (3 pruebas, la mayor parte del archivo de pruebas del store). Está documentado en `README.md:127`, pero depende de un "diagnóstico" que no está en el proyecto (H2).
**Propuesta:** conservarlo solo si el diagnóstico se adjunta; si no, quitar `merge` y su archivo de pruebas y dejar el comportamiento por defecto de `persist`. Es decisión del equipo; no afecta el cumplimiento.

### H7. Cambio no pedido en la construcción de la URL (menor)
**Evidencia:** `servicio.ts:88-95` contra la versión de la Actividad 2 (`url.search = ?ids=${ids.join(',')}&...`). La consigna dice evolucionar sin reconstruir. El comportamiento difiere: la coma pasa a `%2C`. Lo normal es que CoinGecko lo decodifique igual, pero **NO VERIFICADO** contra la API real (sin red). Los tests de Vitest y Playwright pasan porque comparan con `searchParams.get`, que decodifica.
**Propuesta:** revertir a la forma de la Actividad 2, o confirmarlo con una consulta real y dejarlo documentado.

### H8. Primera corrida de `test:e2e` terminó con código 1 (menor, NO VERIFICADO)
**Evidencia:** en la primera ejecución solo vi la cola de la salida (lista de 13 pruebas "passed" y código de salida 1); no capturé el motivo. Las dos ejecuciones siguientes dieron `46 passed` con salida 0. Causa desconocida; no puedo descartar un problema transitorio del entorno (build concurrente con otra corrida, puerto 4173) ni una prueba inestable. No lo investigué más, según lo indicado.

### H9. Se pierde el foco al desmarcar con el filtro "Solo mis favoritas" activo (menor, ya existía en la Actividad 2)
**Evidencia:** `PaginaConsulta.tsx:25-29` filtra con las favoritas del store en vivo. Con ese filtro, desmarcar una tarjeta la quita del DOM y el foco se pierde en `<body>`. Por razonamiento sobre el código, no probado en navegador. No es una regresión: la Actividad 2 tenía la misma lógica.
**Propuesta:** devolver el foco al contenedor de resultados o al siguiente botón.

### H10. El contador de favoritas no se anuncia (sugerencia)
**Evidencia:** `PaginaConsulta.tsx:66-69`: `<p className="contador">` sin región viva; el cambio de "N favoritas" al marcar no lo anuncia el lector de pantalla (la región `role="status"` es otra). El contador solo aparece con resultados en pantalla y en el listado, no en el detalle.
**Propuesta:** `aria-live="polite"` en el contador, o aceptar el comportamiento si se considera decorativo. Tampoco hay prueba del contador (H1/B).

### H11. En el detalle no se puede marcar o desmarcar si la consulta falla (sugerencia)
**Evidencia:** `PaginaDetalle.tsx:49-51`: la tarjeta (y por tanto el botón) solo se renderiza con `estado === 'resultado'`. Con favoritas ahora persistentes, una moneda ya marcada no se puede desmarcar desde el detalle si la API está caída. Igual que en la Actividad 2, solo que ahora el dato dura entre sesiones.

## Comandos ejecutados

Todos en `/home/claude/api3/pulso-abierto`.

| Comando | Resultado |
|---|---|
| `npm run typecheck` | OK (salida 0, sin errores) |
| `npm run lint` | OK (salida 0, sin advertencias) |
| `npm run test` | OK: 4 archivos, 9 pruebas pasadas (Vitest 5.1.1) |
| `npx prettier --check .` | OK: "All matched files use Prettier code style!" |
| `npm run build` | OK (salida 0): 215 módulos, `dist/assets/index-*.js` 362,97 kB (112,85 kB gzip) |
| `npm run test:e2e` (1.ª vez) | Salida 1; solo vi la cola (13 aprobadas). Causa no determinada (H8) |
| `npm run test:e2e` (2.ª vez) | `46 passed (44.1s)`, salida 0 |
| `npm run test:e2e` (3.ª vez) | `46 passed (44.6s)`, salida 0 |
| `diff -rq` / `diff` entre `api2` y `api3` | Cambios acotados, ver sección D |

## Efectos colaterales de la revisión

Los comandos permitidos generan salidas ignoradas por git (`.gitignore`): `dist/` (por `build` y por el `webServer` de Playwright), `test-results/` y `playwright-report/` (por `test:e2e`). No sé si `dist/` existía antes; `test-results/` y `playwright-report/` no estaban en el primer listado, así que los creó esta revisión. No toqué ningún archivo de código, configuración ni documentación.

## No verificado

- Comportamiento con la API real de CoinGecko (sin acceso de red), incluido el efecto de `%2C` en `ids` (H7).
- La persistencia con recarga en un navegador real (H1); solo la infiero del código y de la prueba de `rehydrate`.
- Los casos H3 y H9 se derivan de leer el código; no los ejecuté.
- La afirmación del README sobre la comprobación manual en Chrome (`README.md:134`).
