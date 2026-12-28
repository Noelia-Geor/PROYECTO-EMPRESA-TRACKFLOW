/**
 * TrackFlow Domain Models and Utilities
 *
 * This package provides:
 * - Domain models for logistics (Shipment, Return, Inventory, etc.)
 * - Collection utilities (filtering, sorting, grouping)
 * - Search utilities (linear, binary)
 * - Transformation utilities (counts, sums, averages, etc.)
 * - Business validations (contracts, shipments, returns, inventory)
 *
 * Usage:
 *   import { Shipment, ShipmentStatus } from "trackflow-domain-models";
 *   import { filter, sort, sum, validateShipment } from "trackflow-domain-models";
 */

export * from "./types/index.js";
export * from "./utils/index.js";
