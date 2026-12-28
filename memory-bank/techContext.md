# Contexto técnico

## Estructura del monorepo

El repositorio es una plantilla para desarrollar una empresa a través de varios hitos. Las carpetas tienen responsabilidades separadas; esta descripción sigue [README.es.md](../README.es.md).

| Ruta                                         | Responsabilidad                                                                                                           |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `CONTEXT.md`                                 | Fuente de contexto del dominio de la empresa.                                                                             |
| `uis/`                                       | Aplicaciones frontend: web pública, backoffice, portales y dashboards con interfaz.                                       |
| `services/`                                  | Backend; el README raíz propone una API centralizada con FastAPI y workers solo cuando necesiten ejecutarse por separado. |
| `data/`                                      | Datos fuente, pipelines ETL/ELT, resultados procesados y evaluación.                                                      |
| `agents/`                                    | Agentes de IA, su configuración, prompts, herramientas y pruebas.                                                         |
| `skills/`                                    | Instrucciones y capacidades reutilizables para agentes.                                                                   |
| `mcps/`                                      | Servidores MCP para conectar modelos con sistemas y herramientas.                                                         |
| `workflows/`                                 | Automatizaciones y orquestación entre sistemas.                                                                           |
| `packages/`                                  | Librerías reutilizables, incluidos tipos TypeScript compartidos.                                                          |
| `shared/`                                    | Recursos compartidos pequeños, como esquemas, plantillas y assets.                                                        |
| `docs/`                                      | Arquitectura, decisiones y convenciones transversales.                                                                    |
| `infra/`                                     | Infraestructura y despliegue, como Docker, Terraform y CI/CD.                                                             |
| `scripts/`                                   | Scripts de ayuda puntuales y repetibles.                                                                                  |
| `internal/`                                  | Herramientas de desarrollo estructuradas, como CLIs.                                                                      |
| `docker-compose.yml` (raíz, cuando se añada) | Orquestación local del stack.                                                                                             |

Las descripciones de `uis/`, `services/`, `skills/` y `docs/` también están en sus [README de interfaces](../uis/README.es.md), [README de servicios](../services/README.es.md), [README de skills](../skills/README.es.md) y [README de documentación](../docs/README.es.md). `uis/` reserva `website` para la presencia pública y `backoffice` para la administración interna. Fuente: [uis/README.es.md](../uis/README.es.md).

## Decisiones de este hito

Estos acuerdos forman parte de la solicitud de este hito y todavía no aparecen documentados en los README del repositorio:

- `uis/website` y `uis/backoffice` serán dos aplicaciones separadas.
- Cada aplicación usará Vite, React, TypeScript y Tailwind CSS.
- Se usará npm como gestor de paquetes porque pnpm está roto en el Codespace.
- Las interfaces se construirán primero en español como idioma base; [CONTEXT.md](../CONTEXT.md) recomienda comenzar el soporte multiidioma con un idioma base.

### Recuperación del Codespace (28/12)

La configuración `.devcontainer/devcontainer.json` usa `vscode` como `remoteUser` después de detectar que un contenedor persistente no podía resolver el usuario `codespace`. El contenedor base de Codespaces debe reconstruirse para aplicar el cambio; si GitHub vuelve a mostrar recuperación, usa “Rebuild Container” desde VS Code.

## Identidad visual

`CONTEXT.md` no define una identidad visual. Se elige **Etiqueta de envío**, inspirada en las etiquetas y la señalización de almacén para que TrackFlow se reconozca como empresa logística.

### Colores

| Token        | Color     | Uso                                                   |
| ------------ | --------- | ----------------------------------------------------- |
| `marino`     | `#0e2a47` | Fondos principales y texto sobre claro.               |
| `senal`      | `#ff6a1a` | Fondos de botones y acentos.                          |
| `papel`      | `#f4f6f9` | Fondos claros.                                        |
| `cartón`     | `#b8c2cf` | Bordes y separadores.                                 |
| `tinta`      | `#10161f` | Texto sobre naranja.                                  |
| `noche`      | `#0a1822` | Fondo general de la web (modo oscuro).                |
| `superficie` | `#10232d` | Tarjetas sobre el fondo oscuro.                       |
| `elevada`    | `#162a34` | Superficies elevadas.                                 |
| `crema`      | `#f3f1ec` | Texto principal sobre oscuro y panel claro destacado. |
| `niebla`     | `#9aa7ac` | Texto secundario sobre oscuro.                        |
| `error`      | `#ff8a94` | Mensajes y bordes de error en formularios.            |

El naranja nunca se usa como color de texto sobre fondo blanco o `papel`; solo como fondo de botones con texto `tinta` o como acento sobre `marino`.

### Tipografía

Usar Google Fonts: **Archivo** 700/800 para títulos, **IBM Plex Sans** 400/500/600 para texto y **IBM Plex Mono** 500 para códigos, cifras y etiquetas.

La identidad se aplica a `uis/website` y `uis/backoffice` como tokens de Tailwind mediante `@theme`.

### Decisiones de la web pública (07/10)

- **Modo oscuro:** fondo `noche` en toda la página. El bloque «Tú vendes. Nosotros lo llevamos» es un panel `superficie` con borde sutil (antes era `crema`; se cambió el 07/10 para mantener toda la web en azul).
- **Recurso visual propio:** punto → ruta → nodo → destino (`RouteMark`), usado en las etiquetas de sección, el recorrido del hero, las cifras, la red de transportistas, el mapa y el pie.
- **Movimiento sutil y de una sola vez:** entrada de bloques al hacer scroll (`useReveal`), recorrido «Cómo trabajamos» fijado y guiado por el scroll, mapa real «Dónde estamos» (Natural Earth, generado una vez con d3-geo en `src/content/worldMap.ts`, sin dependencias en ejecución) que se queda fijo mientras un avión vuela de Los Ángeles a Zaragoza siguiendo el scroll. Sin partículas ni animaciones infinitas. Todo se desactiva con `prefers-reduced-motion`.
- **Sin datos de contacto:** `CONTEXT.md` no aporta email, teléfono ni dirección. Desde el 17/10 las llamadas a la acción llevan al formulario de solicitud (simulado).

### Decisiones del hito landing + formulario (17/10)

- **Multipágina con islas:** el enunciado exige `index.html`, `application.html` y `validation.js`. La landing y el formulario son HTML estático (Tailwind en las clases); React solo monta islas para el recorrido y el mapa, cargadas cuando se acercan a la pantalla. `validation.js` es JavaScript sin dependencias y exporta sus reglas para probarlas con `node --test`.
- **Formulario simulado:** no hay backend; el envío valida en el navegador y muestra un éxito simulado que lo dice explícitamente. Sin política de privacidad, email, teléfono ni dirección inventados: el contacto del pie es el propio formulario.
- **SEO sin dominio:** `CONTEXT.md` no da dominio. `canonical`, `og:url`, `og:image`, `sitemap.xml` y `url`/`logo` del JSON-LD solo se generan con una URL https en `SITE_URL` o deducida de `CODESPACE_NAME` (puerto 4173). Schema.org `Organization` (no `LocalBusiness`, que exige dirección).
- **Recorrido «gemelo digital»:** mundo isométrico en SVG (sin WebGL ni Canvas), línea de tiempo pura de 12 escenas y un único bucle `requestAnimationFrame` que escribe atributos sin re-renderizar. Representa la operación actual de `CONTEXT.md`: picking con lista en papel, asignación de transportista por coordinadores, sin seguimiento en tiempo real ni asignación automática.
- **Modos:** escritorio y tablet horizontal con cámara continua e inclinación 3D sutil; móvil y tablet vertical con 6 capítulos y cortes; guion gráfico estático con `prefers-reduced-motion`, modo ligero (ahorro de datos, poca memoria o CPU) o a petición.
- **Nuevo token `error` (`#ff8a94`)** para los mensajes de validación, distinto del naranja `senal`.
- **Menú hamburguesa hasta 1024 px:** la navegación con «Solicitar información» no cabe en una línea en tablet vertical.

### Acabado visual premium (17/10)

- **Hero:** foto del almacén desde el original de 3840 px (variantes hasta 3200 px en AVIF/WebP), etalonaje azul noche con luz cálida y velo solo detrás del texto. Las cifras pasan a un panel de cristal que monta sobre el borde del hero.
- **Gemelo digital:** una sola dirección de luz y sombra para nave, muelle y calle; pantallas lineales con conos de luz en la nave, farolas y ventanas encendidas fuera; aristas superiores iluminadas; cajas con precinto y etiqueta, cubetas, palets con tacos, retractilado, etiquetas de ubicación en los largueros, rótulo de la marca en la pared y nombres de zona pintados en el suelo; camión con faros, pilotos y brillo lateral; halo naranja en el paquete.
- **Rendimiento:** sin `vector-effect` en los polígonos (era el mayor coste por fotograma) y descarte por objeto de lo que queda fuera del encuadre.

### Decisiones del backoffice (07/10)

- **Navegación por hash sin librerías:** `#/` es Inicio. Cada entrada de `src/navigation.ts` (`label`, `path`, `page`) crea a la vez el enlace del menú y la ruta, así que añadir un módulo es añadir una línea.
- **Layout:** menú lateral fijo en fondo `superficie` y zona principal en `noche`; las tarjetas usan `elevada`.

El backend futuro se ubicará en `services/`; el README raíz recomienda una API centralizada con FastAPI. Fuente: [README.es.md](../README.es.md).

## Restricciones del dominio

- **Dos países y operaciones separadas:** TrackFlow opera en Estados Unidos y España, con almacenes en Los Ángeles y Zaragoza. Los almacenes usan sistemas distintos y no tienen visibilidad global compartida del inventario. Fuente: [CONTEXT.md](../CONTEXT.md).
- **Dos idiomas:** el briefing describe español e inglés como idiomas relevantes para el soporte al cliente y recomienda soporte multiidioma, empezando por un idioma base. Fuente: [CONTEXT.md](../CONTEXT.md).
- **Sistemas heredados e integración:** hay dos sistemas de gestión de almacén distintos, un ERP de principios de los años 2010, scripts de integración sin documentar y bases de datos en dos proveedores cloud. Fuente: [CONTEXT.md](../CONTEXT.md).
