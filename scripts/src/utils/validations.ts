import type {
  Carrier,
  Product,
  Shipment,
} from "../types/models.js";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateProduct(product: Product): ValidationResult {
  const errors: string[] = [];

  if (!product.sku || product.sku.trim().length === 0) {
    errors.push("SKU must not be empty");
  }

  if (
    !Number.isFinite(product.weightKg) ||
    product.weightKg <= 0 ||
    product.weightKg > 100
  ) {
    errors.push("Weight must be greater than 0 and at most 100 kg");
  }

  const dimensions = [
    product.dimensions?.lengthCm,
    product.dimensions?.widthCm,
    product.dimensions?.heightCm,
  ];
  if (
    dimensions.some(
      (dimension) =>
        !Number.isFinite(dimension) ||
        (dimension as number) <= 0 ||
        (dimension as number) > 200
    )
  ) {
    errors.push("All dimensions must be greater than 0 and at most 200 cm");
  }

  if (
    !Number.isFinite(product.stockQuantity) ||
    product.stockQuantity < 0
  ) {
    errors.push("Stock quantity must be non-negative");
  }

  if (
    !Number.isFinite(product.minStockThreshold) ||
    product.minStockThreshold < 0
  ) {
    errors.push("Minimum stock threshold must be non-negative");
  }

  if (
    !Number.isFinite(product.unitCostUSD) ||
    product.unitCostUSD <= 0
  ) {
    errors.push("Unit cost must be greater than 0");
  }

  return { valid: errors.length === 0, errors };
}

export function validateShipment(shipment: Shipment): ValidationResult {
  const errors: string[] = [];

  if (
    !Number.isFinite(shipment.quantity) ||
    shipment.quantity <= 0
  ) {
    errors.push("Quantity must be greater than 0");
  }

  if (
    !Number.isFinite(shipment.declaredValueUSD) ||
    shipment.declaredValueUSD <= 0
  ) {
    errors.push("Declared value must be greater than 0");
  }

  if (
    !Number.isFinite(shipment.destination?.distanceKm) ||
    shipment.destination?.distanceKm === undefined ||
    shipment.destination.distanceKm < 0
  ) {
    errors.push("Distance must be greater than or equal to 0");
  }

  return { valid: errors.length === 0, errors };
}

export function validateCarrier(carrier: Carrier): ValidationResult {
  const errors: string[] = [];

  for (const rate of [
    carrier.baseRateUSD,
    carrier.ratePerKgUSD,
    carrier.ratePerKmUSD,
  ]) {
    if (!Number.isFinite(rate) || rate < 0) {
      errors.push("Carrier rates must be greater than or equal to 0");
      break;
    }
  }

  if (
    !Number.isFinite(carrier.avgDeliveryDays) ||
    carrier.avgDeliveryDays <= 0
  ) {
    errors.push("Average delivery days must be greater than 0");
  }

  if (
    !Number.isFinite(carrier.onTimeRate) ||
    carrier.onTimeRate < 0 ||
    carrier.onTimeRate > 100
  ) {
    errors.push("On-time rate must be between 0 and 100");
  }

  if (
    !Number.isFinite(carrier.maxWeightKg) ||
    carrier.maxWeightKg <= 0
  ) {
    errors.push("Maximum weight must be greater than 0");
  }

  if (!Array.isArray(carrier.operatesIn) || carrier.operatesIn.length === 0) {
    errors.push("Carrier must operate in at least one country");
  }

  return { valid: errors.length === 0, errors };
}
