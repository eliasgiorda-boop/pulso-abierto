# Pulso Abierto

Aplicación web que consulta el precio actual en dólares estadounidenses (USD) de Bitcoin, Ethereum y Solana, con su variación en 24 horas, usando la API pública de CoinGecko.

Permite buscar por nombre o símbolo, filtrar, abrir el detalle de cada criptomoneda y marcar favoritas, que se conservan al recargar.

Programación Web, Módulo 4, Actividad 4. Autor: Elías Giorda. Es la versión final del proyecto construido a lo largo de la materia, preparada para producción y publicada.

**Aplicación publicada:** https://pulso-abierto-tau.vercel.app

**Repositorio:** https://github.com/eliasgiorda-boop/pulso-abierto

## Tecnologías

React 19, TypeScript, Vite, React Router, Zustand (estado global y persistencia), Zod (validación), Vitest y Testing Library (pruebas), Playwright (pruebas en navegador), ESLint y Prettier.

## Instalación y ejecución

Requisitos: Node.js LTS y npm.

```bash
npm ci            # instala las dependencias, en las versiones exactas de package-lock.json
npm run dev       # ejecuta la aplicación en desarrollo (http://localhost:5173)
npm run test      # ejecuta las pruebas
npm run build     # genera la versión de producción en dist/
npm run preview   # sirve localmente el build para comprobarlo (http://localhost:4173)
```

El proyecto no usa variables de entorno: la dirección de la API de CoinGecko es pública y está definida en `src/features/criptomonedas/servicio.ts`.

| Script              | Qué hace                                                |
| ------------------- | ------------------------------------------------------- |
| `npm run typecheck` | Comprueba los tipos con TypeScript.                     |
| `npm run lint`      | Analiza el código con ESLint (incluye reglas de hooks). |
| `npm run build`     | Comprueba tipos y genera la versión de producción.      |
| `npm run preview`   | Sirve localmente la versión de producción.              |
| `npm run test`      | Corre las pruebas de Vitest y Testing Library.          |
| `npm run test:e2e`  | Corre las pruebas de Playwright en un navegador.        |

## Pruebas

### Vitest y Testing Library

```bash
npm run test
```

Están junto al código, en archivos `*.test.ts` y `*.test.tsx`. Usan `fetch` simulado: no hacen solicitudes a CoinGecko y sus precios son datos de prueba.

| Archivo                   | Caso de la consigna                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------ |
| `favoritas.test.tsx`      | A. Marcar y desmarcar una favorita; la marca se ve en el listado y en el detalle     |
| `consulta.test.tsx`       | B. Carga seguida de resultado. C. Error, mensaje, reintento y recuperación           |
| `servicio.test.ts`        | D. Respuesta exitosa con la forma que usa la aplicación, y respuesta con `ok: false` |
| `favoritas.store.test.ts` | Diagnóstico: un dato guardado que la aplicación no admite se descarta al recuperar   |

### Playwright

Las pruebas están en `tests/`, una spec de Playwright por categoría: estructura, teclado y lector, pantallas y datos, formularios, estados, fallas, datos externos y rutas, y tipos. Interceptan las respuestas de CoinGecko, así que los precios de las pruebas son datos de prueba.

```bash
npx playwright install chromium   # una sola vez: descarga el navegador de pruebas
npm run test:e2e                  # compila, levanta vite preview y corre las 48 pruebas
```

## API

```
GET https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true
```

Es el mismo endpoint de la Actividad 1, con dos parámetros más: la variación en 24 horas y el momento de la última actualización. La respuesta se valida con Zod antes de usarse.

## Rutas

| Ruta                 | Página                | Qué representa                                    |
| -------------------- | --------------------- | ------------------------------------------------- |
| `/`                  | Consulta y resultados | Formulario, estado de la operación y listado      |
| `/criptomonedas/:id` | Detalle               | Una criptomoneda identificada por el id de la URL |
| `*`                  | Página no encontrada  | Dirección que no coincide con ninguna ruta        |

Un id que no es `bitcoin`, `ethereum` ni `solana` (por ejemplo `/criptomonedas/dogecoin`) muestra "Criptomoneda no encontrada", distinto de la página 404.

## Estructura

```
index.html                      Documento de entrada; enlaza la hoja de estilos con <link>
src/
  main.tsx                      Punto de entrada: monta React
  estilos.css                   Hoja de estilos externa (sin estilos internos ni en línea)
  app/
    App.tsx                     Rutas de la aplicación
    Layout.tsx                  Encabezado, contenido principal, pie y foco al navegar
  shared/                       Piezas reutilizables sin dominio: logo, 404, formato, título
  features/criptomonedas/
    tipos.ts                    Tipos del dominio y estados de la solicitud
    catalogo.ts                 Las tres criptomonedas y la validación del id
    esquemas.ts                 Esquemas de Zod (formulario y respuesta de la API)
    servicio.ts                 Único módulo que conoce la API: fetch, response.ok, JSON, errores
    favoritas.store.ts          Store de Zustand: favoritas, acción para alternar y persistencia
    useCotizaciones.ts          Hooks: consulta del listado y del detalle, con cancelación
    listado.ts                  Filtrado y orden (funciones puras)
    componentes/                Controles, estado, lista, tarjeta, favorita, variación
    paginas/                    Sección (estado compartido), consulta y detalle
  pruebas/                      Preparación de Vitest y datos de prueba
```

Los archivos `*.test.ts` y `*.test.tsx` están al lado del módulo que prueban.

## Estado

| Dato                          | Dónde está                                              |
| ----------------------------- | ------------------------------------------------------- |
| Texto del formulario          | Local, en `ControlesConsulta`                           |
| Criterios aplicados y datos   | Compartido en `SeccionCriptomonedas` (listado y vuelta) |
| Carga y error                 | Parte del estado de la solicitud, no se guardan         |
| Favoritas                     | Global, en el store de Zustand, con persistencia        |
| Colección visible, cantidades | Derivados: se calculan al mostrar                       |

Las favoritas se guardan en `localStorage` con la clave `pulso-abierto-favoritas`. Al recuperarlas se conservan solo los identificadores que la aplicación admite.

## Estados de la interfaz

Inicial, carga, resultado, sin datos, sin coincidencias y error con reintento. Cada uno se comunica con texto e ícono, además del color, en una región `role="status"` que anuncian los lectores de pantalla.

### Simulación controlada (solo en desarrollo)

| URL                                     | Efecto                                 |
| --------------------------------------- | -------------------------------------- |
| `http://localhost:5173/?simular=vacio`  | Respuesta sin precios (sin datos)      |
| `http://localhost:5173/?simular=error`  | Error 500 y botón de reintento         |
| `http://localhost:5173/?simular=limite` | Límite de consultas (429)              |
| `http://localhost:5173/?simular=lento`  | Demora de 4 segundos (estado de carga) |

En el build de producción el parámetro se ignora. El código de simulación queda en el bundle aunque no se puede activar; se aceptó así para no complicar la configuración (mismo criterio que en la Actividad 1).

## Decisiones

- **Consultar siempre pide datos nuevos.** Enviar el formulario valida los criterios con Zod y vuelve a consultar CoinGecko, aunque solo cambie el filtro. Así la operación que se valida es la misma que actualiza los precios.
- **Estado elevado a la sección.** La consulta y los criterios viven en `SeccionCriptomonedas`, el ancestro común del listado y el detalle, para que no se pierdan al ir y volver.
- **Favoritas en un store global.** Las usan dos páginas y tienen que conservarse al recargar: pasaron a Zustand con `persist`. El botón y la tarjeta leen con selectores solo si su moneda es favorita.
- **Persistencia mínima.** Sin versionado ni migraciones, que la consigna no pide. La única opción agregada es `merge`, para revisar el dato guardado: salió del diagnóstico de la Actividad 3 (ver `revision/DECISIONES.md`).
- **El detalle no depende del listado.** Lee el id de la URL, lo valida y pide sus datos; funciona con acceso directo y al recargar.
- **Filtro "Mostrar" en lugar de ordenar.** Con solo tres activos, ordenar aportaba poco; el control de selección filtra por todas, las que suben, las que bajan o las favoritas. Se decidió al probar la app con la API real.
- **Insignias propias.** Cada moneda tiene una insignia de diseño propio; no se usan los logos oficiales.

## Mejora de mantenibilidad (Actividad 4)

- **Problema identificado.** Código duplicado en `src/features/criptomonedas/useCotizaciones.ts`: los dos hooks (`useCotizaciones`, del listado, y `useCotizacionDetalle`, del detalle) repetían el mismo bloque que convierte los datos recibidos en el estado "resultado" o en el estado "sin datos". Si cambiaba ese criterio, había que acordarse de modificarlo en dos lugares.
- **Cambio realizado.** Se extrajo ese bloque a una función, `aEstadoResultado`, que usan los dos hooks. Es la única modificación: no cambia ningún comportamiento ni toca otros archivos.
- **Cómo se comprobó que no hubo regresiones.** `npm run lint` y `npm run build` (que incluye la comprobación de tipos) sin errores; `npm run test`, 9 de 9, incluidas las pruebas de consulta que pasan por ese código (carga y resultado, error y reintento); y `npm run test:e2e`, 48 de 48, que recorren el listado y el detalle sobre el build de producción.

## Despliegue

La aplicación está publicada en Vercel, vinculada a este repositorio: cada push a `main` genera un despliegue nuevo.

| Configuración        | Valor                                    |
| -------------------- | ---------------------------------------- |
| Preset               | Vite                                     |
| Comando de build     | `npm run build`                          |
| Directorio de salida | `dist`                                   |
| Variables de entorno | Ninguna                                  |
| Rutas                | `vercel.json` (ver el problema de abajo) |

**Problema encontrado solo en la versión publicada.** En el primer despliegue, entrar al detalle desde el listado funcionaba, pero abrir directamente o recargar `/criptomonedas/solana` devolvía la página `404: NOT_FOUND` de Vercel. La causa: la navegación interna la resuelve React Router en el navegador, pero en un acceso directo Vercel busca un archivo con esa ruta, que no existe. Se agregó `vercel.json` con una regla que resuelve todas las rutas con `index.html`. Después del segundo despliegue, la misma dirección carga el detalle, y una dirección inexistente muestra la página "Esta página no existe" de la aplicación.

## Uso de inteligencia artificial

El código, la documentación y el despliegue se hicieron con Claude (Anthropic), dirigido y controlado por el autor, que decide qué se acepta y se hace responsable del resultado.

| Documento                          | Contenido                                                                               |
| ---------------------------------- | --------------------------------------------------------------------------------------- |
| `registro-uso-ia-actividad-4.pdf`  | Actividad 4: roles, qué se pidió en cada etapa, decisiones, correcciones y limitaciones |
| `revision/evidencias/actividad-4/` | Registro de verificación de la versión publicada y capturas                             |
| `registro-uso-ia-actividad-3.pdf`  | Actividad 3                                                                             |
| `revision/` (resto)                | Actividad 3: prompt e informe de la revisión independiente, decisiones y evidencia      |

## Verificación final

| Comprobación          | Resultado                                                                                                                                                                  |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pruebas ejecutadas    | `npm run test`: 9 de 9. `npm run lint`: sin errores. `npm run test:e2e`: 48 de 48                                                                                          |
| Build generado        | `npm run build`: correcto (comprobación de tipos y build de Vite)                                                                                                          |
| Preview comprobado    | `npm run preview`: las 48 pruebas de Playwright corren sobre esa versión (carga, consulta, navegación, favoritas), con respuestas simuladas de la API                      |
| Despliegue realizado  | https://pulso-abierto-tau.vercel.app, desde la rama `main`                                                                                                                 |
| Versión publicada     | Con la API real de CoinGecko: consulta, detalle, recarga de una ruta de detalle, favoritas, formulario, vista de escritorio y móvil (390 px y un teléfono), consola limpia |
| Dependencias          | `npm audit`: 0 vulnerabilidades                                                                                                                                            |
| Fecha de verificación | 3 de diciembre de 2026                                                                                                                                                     |

El detalle de cada comprobación de la versión publicada está en `revision/evidencias/actividad-4/registro.md`.
