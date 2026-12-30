# Carpeta `scripts`

Esta carpeta contiene **scripts auxiliares** del monorepo: automatizaciones de desarrollo, utilidades de mantenimiento, tareas repetitivas (setup, lint, migraciones, generación de datos, etc.) y tooling interno.

- **Propósito principal**: agrupar herramientas de soporte que no pertenecen a una app/agente/pipeline específico, pero facilitan el trabajo del equipo.
- **Recomendación**: documenta cada script (qué hace, parámetros, requisitos, ejemplos de uso) y procura que sean reproducibles (y seguros) en distintos entornos.

## Modelos y utilidades de TrackFlow

Ubicado en `scripts/src/`, este paquete implementa el contexto del hito 2:

- `src/types/models.ts`: `Product`, `Shipment`, `Carrier`, `InventoryMovement`, dimensiones y tipos de dominio.
- `src/utils/collections.ts`: filtros y ordenaciones de productos y transportistas sin mutar la entrada.
- `src/utils/search.ts`: búsqueda lineal por SKU/ID y búsqueda binaria por peso.
- `src/utils/transformations.ts`: costos, puntuaciones, selección de transportista y reportes agregados.
- `src/utils/validations.ts`: validaciones de productos, envíos y transportistas.

### Compilación

```bash
npm run build        # Compilar TypeScript → dist/
npm run dev          # Modo watch
npm run typecheck    # Comprobar tipos sin generar archivos
npm run lint         # Ejecutar oxlint
npm run test         # Ejecutar tests (node --test)
```

### Contexto

Basado en [CONTEXT.md](../CONTEXT.md):
- **Fundada:** 2009, Los Ángeles
- **Operaciones:** USA, España (almacenes en Los Ángeles, Zaragoza)
- **Empleados:** ~130 (70 operarios de almacén)
- **Transportistas:** 8 (UPS, FedEx, DHL, MRW, SEUR, 2 locales en España)
- **Tasa de devolución:** 18–25% por cliente
- **Operaciones 24/7:** Atención al cliente (15 agentes), seguimiento, cumplimiento
