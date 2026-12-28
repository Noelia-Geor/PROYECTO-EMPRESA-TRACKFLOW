# Carpeta `scripts`

Esta carpeta contiene **scripts auxiliares** del monorepo: automatizaciones de desarrollo, utilidades de mantenimiento, tareas repetitivas (setup, lint, migraciones, generación de datos, etc.) y tooling interno.

- **Propósito principal**: agrupar herramientas de soporte que no pertenecen a una app/agente/pipeline específico, pero facilitan el trabajo del equipo.
- **Recomendación**: documenta cada script (qué hace, parámetros, requisitos, ejemplos de uso) y procura que sean reproducibles (y seguros) en distintos entornos.

## Paquete de Modelos de Dominio de TrackFlow

Ubicado en `scripts/src/`, este paquete TypeScript proporciona:

### Tipos de Dominio (`src/types/models.ts`)
Entidades centrales para logística de TrackFlow:
- **Shipment** — Pedido B2B a través del pipeline logístico
- **Return** — Solicitud de devolución y logística inversa
- **InventoryItem** — Cantidades de SKU por almacén (Los Ángeles, Zaragoza)
- **Client**, **Consumer**, **Operator**, **CarrierMetric**, **WarehouseOperation**
- Enums: `Country`, `WarehouseLocation`, `ShipmentStatus`, `ReturnStatus`, `ProductCondition`, `Carrier`

### Utilidades de Colecciones (`src/utils/collections.ts`)
Operaciones funcionales de arrays: filter, sort, groupBy, chunk, unique, reverse, take, skip, findFirst

### Utilidades de Búsqueda (`src/utils/search.ts`)
- **Búsqueda lineal** — O(n) para arrays desordenados
- **Búsqueda binaria** — O(log n) para arrays ordenados
- Helpers: binarySearchNumber, binarySearchByString, linearSearchAll, findRange

### Utilidades de Transformación (`src/utils/transformations.ts`)
Agregaciones y análisis:
- Conteos: `count`, `countBy`
- Sumas: `sum`, `sumBy`
- Extremos: `max`, `maxItem`, `min`, `minItem`
- Tendencia central: `average`, `averageBy`, `percentile`
- Indexación: `indexBy`, `frequency`

### Validaciones de Negocio (`src/utils/validations.ts`)
Reglas específicas del dominio:
- `validateClientContract` — Fechas, email, tasa de devolución (típico 18–25%)
- `validateShipment` — Artículos, ubicaciones, asignación de transportista, transiciones de estado
- `validateReturn` — Vinculación a envío, estado, condición de producto, fechas
- `validateInventoryItem` — Restricciones de cantidad, alertas de stock bajo
- `validateReturnToShipment` — Validación de vinculación

### Compilación

```bash
npm run build        # Compilar TypeScript → dist/
npm run dev          # Modo watch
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
