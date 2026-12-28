# `scripts` folder

This folder contains **helper scripts** for the monorepo: development automation, maintenance utilities, repetitive tasks (setup, lint, migrations, data generation, etc.), and internal tooling.

- **Main purpose**: group support tools that do not belong to a specific app, agent, or pipeline but make the team’s work easier.
- **Recommendation**: document each script (what it does, parameters, requirements, usage examples) and keep them reproducible (and safe) across environments.

## TrackFlow Domain Models Package

Located at `scripts/src/`, this TypeScript package provides:

### Domain Types (`src/types/models.ts`)
Core entities for TrackFlow logistics:
- **Shipment** — B2B client order through logistics pipeline
- **Return** — Consumer return request and reverse logistics
- **InventoryItem** — SKU quantities per warehouse (Los Angeles, Zaragoza)
- **Client**, **Consumer**, **Operator**, **CarrierMetric**, **WarehouseOperation**
- Enums: `Country`, `WarehouseLocation`, `ShipmentStatus`, `ReturnStatus`, `ProductCondition`, `Carrier`

### Collection Utilities (`src/utils/collections.ts`)
Functional array operations: filter, sort, groupBy, chunk, unique, reverse, take, skip, findFirst

### Search Utilities (`src/utils/search.ts`)
- **Linear search** — O(n) for unsorted arrays
- **Binary search** — O(log n) for sorted arrays
- Helpers: binarySearchNumber, binarySearchByString, linearSearchAll, findRange

### Transformation Utilities (`src/utils/transformations.ts`)
Aggregations and analytics:
- Counts: `count`, `countBy`
- Sums: `sum`, `sumBy`
- Extrema: `max`, `maxItem`, `min`, `minItem`
- Central tendency: `average`, `averageBy`, `percentile`
- Indexing: `indexBy`, `frequency`

### Business Validations (`src/utils/validations.ts`)
Domain-specific rules:
- `validateClientContract` — Dates, email, return rate (18–25% typical)
- `validateShipment` — Items, locations, carrier assignment, status transitions
- `validateReturn` — Linkage to shipment, status, product condition, dates
- `validateInventoryItem` — Quantity constraints, low-stock alerts
- `validateReturnToShipment` — Linking validation

### Build

```bash
npm run build        # Compile TypeScript → dist/
npm run dev          # Watch mode
npm run lint         # Run oxlint
npm run test         # Run tests (node --test)
```

### Context

Based on [CONTEXT.md](../CONTEXT.md):
- **Founded:** 2009, Los Angeles  
- **Operations:** USA, Spain (Los Angeles, Zaragoza warehouses)
- **Employees:** ~130 (70 warehouse operators)
- **Carriers:** 8 (UPS, FedEx, DHL, MRW, SEUR, 2 local in Spain)
- **Return rate:** 18–25% per client
- **24/7 Operations:** Customer service (15 agents), tracking, fulfillment

> _Spanish version: [README.es.md](./README.es.md)._
