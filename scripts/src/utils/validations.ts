/**
 * Business validations for TrackFlow domain.
 * Rules based on CONTEXT.md: 2 countries, 70 operators, 8 carriers, 18-25% returns.
 */

import { Shipment, Return, Client, InventoryItem, Carrier } from "../types/models.js";

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validate client contract dates
 * @param client Client to validate
 * @returns Validation result
 */
export function validateClientContract(client: Client): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!client.name || client.name.trim().length === 0) {
    errors.push("Client name is required");
  }

  if (!["USA", "Spain"].includes(client.country)) {
    errors.push("Client country must be USA or Spain");
  }

  if (
    !client.contactEmail ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(client.contactEmail)
  ) {
    errors.push("Client email must be valid");
  }

  const start = new Date(client.contractStartDate);
  const end = new Date(client.contractEndDate);

  if (isNaN(start.getTime())) {
    errors.push("Contract start date must be valid ISO 8601 date");
  }

  if (isNaN(end.getTime())) {
    errors.push("Contract end date must be valid ISO 8601 date");
  }

  if (!isNaN(start.getTime()) && !isNaN(end.getTime()) && start >= end) {
    errors.push("Contract end date must be after start date");
  }

  if (client.returnRatePercentage < 0 || client.returnRatePercentage > 100) {
    errors.push("Return rate must be between 0 and 100");
  }

  // TrackFlow typical return rate: 18-25%
  if (
    client.returnRatePercentage < 10 ||
    client.returnRatePercentage > 40
  ) {
    warnings.push(
      `Return rate ${client.returnRatePercentage}% is outside typical 18-25% range`
    );
  }

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Validate shipment order
 * @param shipment Shipment to validate
 * @returns Validation result
 */
export function validateShipment(shipment: Shipment): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!shipment.clientId || shipment.clientId.trim().length === 0) {
    errors.push("Shipment must reference a client");
  }

  if (!shipment.consumerId || shipment.consumerId.trim().length === 0) {
    errors.push("Shipment must reference a consumer");
  }

  if (!Array.isArray(shipment.items) || shipment.items.length === 0) {
    errors.push("Shipment must contain at least one item");
  }

  for (const item of shipment.items || []) {
    if (!item.skuId || item.skuId.trim().length === 0) {
      errors.push("All shipment items must have a SKU ID");
    }
    if (item.quantity <= 0) {
      errors.push("Shipment item quantity must be positive");
    }
  }

  if (!["Los Angeles", "Zaragoza"].includes(shipment.originWarehouse)) {
    errors.push("Origin warehouse must be Los Angeles or Zaragoza");
  }

  if (!["USA", "Spain"].includes(shipment.destinationCountry)) {
    errors.push("Destination country must be USA or Spain");
  }

  if (
    !shipment.destinationAddress ||
    shipment.destinationAddress.trim().length === 0
  ) {
    errors.push("Shipment must have a destination address");
  }

  // Validation status transitions
  const validStatuses = [
    "pending",
    "picked",
    "packed",
    "handed_to_carrier",
    "in_transit",
    "delivered",
    "failed",
  ];
  if (!validStatuses.includes(shipment.status)) {
    errors.push(`Shipment status must be one of: ${validStatuses.join(", ")}`);
  }

  // If handed to carrier, must have carrier and tracking
  if (shipment.status !== "pending" && shipment.status !== "picked" && shipment.status !== "packed") {
    if (!shipment.assignedCarrier) {
      errors.push(
        "Shipment must have assigned carrier after being handed to carrier"
      );
    }
    if (!shipment.trackingNumber) {
      warnings.push("Shipment should have tracking number after handoff");
    }
  }

  // Validate carrier
  if (shipment.assignedCarrier) {
    const validCarriers = Object.values(Carrier);
    if (!validCarriers.includes(shipment.assignedCarrier)) {
      errors.push(
        `Assigned carrier must be one of: ${validCarriers.join(", ")}`
      );
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Validate return request
 * @param returnReq Return request to validate
 * @returns Validation result
 */
export function validateReturn(returnReq: Return): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!returnReq.shipmentId || returnReq.shipmentId.trim().length === 0) {
    errors.push("Return must reference a shipment");
  }

  if (!returnReq.consumerId || returnReq.consumerId.trim().length === 0) {
    errors.push("Return must reference a consumer");
  }

  if (!returnReq.clientId || returnReq.clientId.trim().length === 0) {
    errors.push("Return must reference a client");
  }

  if (!returnReq.skuId || returnReq.skuId.trim().length === 0) {
    errors.push("Return must reference a SKU");
  }

  if (returnReq.quantity <= 0) {
    errors.push("Return quantity must be positive");
  }

  if (!returnReq.reason || returnReq.reason.trim().length === 0) {
    errors.push("Return must have a reason");
  }

  const validStatuses = [
    "requested",
    "approved",
    "rejected",
    "picked_up",
    "received",
    "inspected",
    "refunded",
    "discarded",
  ];
  if (!validStatuses.includes(returnReq.status)) {
    errors.push(`Return status must be one of: ${validStatuses.join(", ")}`);
  }

  // Validate date ordering
  const requestedAt = new Date(returnReq.requestedAt);
  if (isNaN(requestedAt.getTime())) {
    errors.push("Return requestedAt must be valid ISO 8601 date");
  }

  if (returnReq.approvedAt) {
    const approvedAt = new Date(returnReq.approvedAt);
    if (isNaN(approvedAt.getTime())) {
      errors.push("Return approvedAt must be valid ISO 8601 date if provided");
    } else if (approvedAt < requestedAt) {
      errors.push("Approval date cannot be before request date");
    }
  }

  // If inspected, must have product condition
  if (returnReq.status === "inspected" && !returnReq.productCondition) {
    errors.push("Inspected return must have product condition assigned");
  }

  const validConditions = [
    "pristine",
    "acceptable",
    "damaged",
    "defective",
    "unreturnable",
  ];
  if (
    returnReq.productCondition &&
    !validConditions.includes(returnReq.productCondition)
  ) {
    errors.push(
      `Product condition must be one of: ${validConditions.join(", ")}`
    );
  }

  // TrackFlow processes 18-25% of orders as returns
  if (returnReq.quantity > 1000) {
    warnings.push("Unusually large return quantity; verify legitimacy");
  }

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Validate inventory item
 * @param item Inventory item to validate
 * @returns Validation result
 */
export function validateInventoryItem(item: InventoryItem): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!item.skuId || item.skuId.trim().length === 0) {
    errors.push("Inventory item must reference a SKU");
  }

  if (!["Los Angeles", "Zaragoza"].includes(item.warehouseLocation)) {
    errors.push("Warehouse location must be Los Angeles or Zaragoza");
  }

  if (!Number.isInteger(item.quantity) || item.quantity < 0) {
    errors.push("Quantity must be non-negative integer");
  }

  if (!Number.isInteger(item.reserved) || item.reserved < 0) {
    errors.push("Reserved must be non-negative integer");
  }

  if (item.reserved > item.quantity) {
    errors.push("Reserved quantity cannot exceed total quantity");
  }

  if (item.available !== item.quantity - item.reserved) {
    errors.push(
      "Available must equal quantity - reserved (recalculated on update)"
    );
  }

  // Low stock warning
  if (item.quantity < 10) {
    warnings.push(`Low stock: ${item.quantity} units remaining`);
  }

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Check if shipment and return can be linked
 * @param shipment Shipment
 * @param returnReq Return request
 * @returns Validation result
 */
export function validateReturnToShipment(
  shipment: Shipment,
  returnReq: Return
): ValidationResult {
  const errors: string[] = [];

  if (shipment.id !== returnReq.shipmentId) {
    errors.push("Return must reference the shipment");
  }

  if (shipment.clientId !== returnReq.clientId) {
    errors.push("Return client must match shipment client");
  }

  if (shipment.consumerId !== returnReq.consumerId) {
    errors.push("Return consumer must match shipment consumer");
  }

  // Check if SKU was in shipment
  const shipmentHasSku = shipment.items.some((item) => item.skuId === returnReq.skuId);
  if (!shipmentHasSku) {
    errors.push("SKU in return was not in original shipment");
  }

  // Shipment must be delivered before return
  if (shipment.status !== "delivered" && shipment.status !== "failed") {
    errors.push(
      "Return can only be requested for delivered or failed shipments"
    );
  }

  return { valid: errors.length === 0, errors, warnings: [] };
}

/**
 * Merge validation results
 * @param results Array of validation results
 * @returns Combined validation result
 */
export function mergeValidationResults(
  results: ValidationResult[]
): ValidationResult {
  const allErrors: string[] = [];
  const allWarnings: string[] = [];

  for (const result of results) {
    allErrors.push(...result.errors);
    allWarnings.push(...result.warnings);
  }

  return {
    valid: allErrors.length === 0,
    errors: allErrors,
    warnings: allWarnings,
  };
}
