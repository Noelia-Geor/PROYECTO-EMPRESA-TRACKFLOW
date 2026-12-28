/**
 * Domain models for TrackFlow logistics enterprise.
 * Based on CONTEXT.md — 2 countries, 70 warehouse operators, 8 carriers, 18-25% returns rate.
 */

/** Unique identifier for entities */
export type Id = string;

/** Available countries: USA and Spain */
export type Country = "USA" | "Spain";

/** Warehouse locations */
export type WarehouseLocation = "Los Angeles" | "Zaragoza";

/** Shipment status lifecycle */
export type ShipmentStatus = "pending" | "picked" | "packed" | "handed_to_carrier" | "in_transit" | "delivered" | "failed";

/** Return request status */
export type ReturnStatus = "requested" | "approved" | "rejected" | "picked_up" | "received" | "inspected" | "refunded" | "discarded";

/** Product condition after return inspection */
export type ProductCondition = "pristine" | "acceptable" | "damaged" | "defective" | "unreturnable";

/** Carrier names across both countries */
export enum Carrier {
  UPS = "UPS",
  FedEx = "FedEx",
  DHL = "DHL",
  MRW = "MRW",
  SEUR = "SEUR",
  LocalCarrier1 = "Local_Carrier_1_ES",
  LocalCarrier2 = "Local_Carrier_2_ES",
}

/** Base entity with audit timestamps */
export interface BaseEntity {
  id: Id;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

/** SKU (Stock Keeping Unit) for inventory tracking */
export interface Sku extends BaseEntity {
  sku: string; // Product code
  name: string;
  weight: number; // kg
  price: number; // EUR
  clientId: Id; // B2B client
}

/** Warehouse inventory record */
export interface InventoryItem extends BaseEntity {
  skuId: Id;
  warehouseLocation: WarehouseLocation;
  quantity: number;
  reserved: number; // Allocated to pending shipments
  available: number; // quantity - reserved
}

/** E-commerce client (B2B) */
export interface Client extends BaseEntity {
  name: string;
  country: Country;
  contactEmail: string;
  returnRatePercentage: number; // 0-100, typically 18-25
  contractStartDate: string; // ISO 8601
  contractEndDate: string; // ISO 8601
}

/** Consumer (B2C) shipping destination */
export interface Consumer extends BaseEntity {
  email: string;
  phone?: string;
  country: Country;
}

/** Shipment order from B2B client */
export interface Shipment extends BaseEntity {
  clientId: Id;
  consumerId: Id;
  items: Array<{ skuId: Id; quantity: number }>;
  originWarehouse: WarehouseLocation;
  destinationCountry: Country;
  destinationAddress: string;
  status: ShipmentStatus;
  assignedCarrier?: Carrier;
  trackingNumber?: string;
  handedToCarrierAt?: string; // ISO 8601
  estimatedDeliveryDate?: string; // ISO 8601
  actualDeliveryDate?: string; // ISO 8601
  failureReason?: string;
}

/** Return request from consumer */
export interface Return extends BaseEntity {
  shipmentId: Id;
  consumerId: Id;
  clientId: Id;
  skuId: Id;
  quantity: number;
  reason: string; // "defect", "wrong_size", "changed_mind", etc.
  status: ReturnStatus;
  requestedAt: string; // ISO 8601
  approvedAt?: string;
  pickedUpAt?: string;
  receivedAt?: string;
  inspectionDate?: string; // ISO 8601
  productCondition?: ProductCondition;
  notes?: string;
}

/** Carrier performance metrics */
export interface CarrierMetric extends BaseEntity {
  carrier: Carrier;
  country: Country;
  totalShipments: number;
  successfulDeliveries: number;
  failedDeliveries: number;
  averageDeliveryDays: number;
  costPerKg: number; // EUR
  lastUpdated: string; // ISO 8601
}

/** Warehouse operation record */
export interface WarehouseOperation extends BaseEntity {
  warehouseLocation: WarehouseLocation;
  operationType: "inbound" | "outbound" | "inventory_check" | "return_inspection";
  shipmentOrReturnId: Id;
  operatorId: Id;
  completedAt: string; // ISO 8601
  notes?: string;
}

/** Employee in warehouse or operations */
export interface Operator extends BaseEntity {
  name: string;
  employeeId: string;
  warehouseLocation: WarehouseLocation;
  role: "picker" | "packer" | "quality_inspector" | "supervisor";
  department: "warehouse_ops" | "last_mile" | "reverse_logistics" | "customer_service";
}
