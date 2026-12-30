# `scripts` folder

This folder contains **helper scripts** for the monorepo: development automation, maintenance utilities, repetitive tasks (setup, lint, migrations, data generation, etc.), and internal tooling.

- **Main purpose**: group support tools that do not belong to a specific app, agent, or pipeline but make the team’s work easier.
- **Recommendation**: document each script (what it does, parameters, requirements, usage examples) and keep them reproducible (and safe) across environments.

## TrackFlow Domain Models Package

Located at `scripts/src/`, this TypeScript package implements the milestone 2 context:

- `src/types/models.ts`: `Product`, `Shipment`, `Carrier`, `InventoryMovement`, dimensions and domain types.
- `src/utils/collections.ts`: product and carrier filters and sorting without mutating input arrays.
- `src/utils/search.ts`: linear SKU/ID search and binary search by weight.
- `src/utils/transformations.ts`: shipping costs, carrier scoring, carrier selection and warehouse reports.
- `src/utils/validations.ts`: product, shipment and carrier business validations.

### Build

```bash
npm run build        # Compile TypeScript → dist/
npm run dev          # Watch mode
npm run typecheck    # Check types without emitting files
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
