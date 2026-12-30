import type {
  Carrier,
  Product,
  ProductCategory,
  Shipment,
  ShipmentStatus,
} from "../types/models.js";

export function calculateShippingCost(
  shipment: Shipment,
  product: Product,
  carrier: Carrier
): number {
  const baseCost =
    carrier.baseRateUSD +
    product.weightKg * carrier.ratePerKgUSD * shipment.quantity +
    shipment.destination.distanceKm * carrier.ratePerKmUSD;

  const priorityMultiplier =
    shipment.priority === "Express"
      ? 1.3
      : shipment.priority === "Same-day"
        ? 1.6
        : 1;

  return Math.round(baseCost * priorityMultiplier * 100) / 100;
}

export function scoreCarrierForShipment(
  carrier: Carrier,
  shipment: Shipment,
  product: Product
): number {
  let score = 0;

  if (carrier.operatesIn.includes(shipment.destination.country)) score += 20;
  if (product.weightKg * shipment.quantity <= carrier.maxWeightKg) score += 20;
  if (carrier.acceptsPriority.includes(shipment.priority)) score += 15;

  if (!product.isFragile || carrier.handlesFragile) score += 15;

  score += carrier.onTimeRate * 0.3;
  return Math.round(score * 100) / 100;
}

export function selectBestCarrier(
  carriers: Carrier[],
  shipment: Shipment,
  product: Product
): { carrier: Carrier; score: number; cost: number } | null {
  let best: { carrier: Carrier; score: number; cost: number } | null = null;

  for (const carrier of carriers) {
    const score = scoreCarrierForShipment(carrier, shipment, product);
    if (score < 50) continue;

    const candidate = {
      carrier,
      score,
      cost: calculateShippingCost(shipment, product, carrier),
    };
    if (best === null || candidate.cost < best.cost) best = candidate;
  }

  return best;
}

export function countProductsByCategory(
  products: Product[]
): Record<ProductCategory, number> {
  const categories: ProductCategory[] = [
    "Fashion",
    "Electronics",
    "Cosmetics",
    "Home",
    "Other",
  ];
  const counts = Object.fromEntries(
    categories.map((category) => [category, 0])
  ) as Record<ProductCategory, number>;

  for (const product of products) {
    counts[product.category] += 1;
  }
  return counts;
}

export function calculateTotalInventoryValue(products: Product[]): number {
  const total = products.reduce(
    (sum, product) => sum + product.stockQuantity * product.unitCostUSD,
    0
  );
  return Math.round(total * 100) / 100;
}

export function calculateAverageShipmentDistance(
  shipments: Shipment[]
): number {
  if (shipments.length === 0) return 0;
  const total = shipments.reduce(
    (sum, shipment) => sum + shipment.destination.distanceKm,
    0
  );
  return Math.round((total / shipments.length) * 100) / 100;
}

export function groupShipmentsByStatus(
  shipments: Shipment[]
): Record<ShipmentStatus, Shipment[]> {
  const groups: Record<ShipmentStatus, Shipment[]> = {
    Pending: [],
    Assigned: [],
    "In transit": [],
    Delivered: [],
    Failed: [],
  };

  for (const shipment of shipments) {
    groups[shipment.status].push(shipment);
  }
  return groups;
}

export function findTopCarriers(
  shipments: Shipment[],
  topN: number
): Array<{ carrier: string; count: number }> {
  if (!Number.isInteger(topN) || topN <= 0) return [];

  const usage = new Map<string, number>();
  for (const shipment of shipments) {
    if (shipment.carrier === null) continue;
    usage.set(
      shipment.carrier,
      (usage.get(shipment.carrier) ?? 0) + 1
    );
  }

  return [...usage.entries()]
    .map(([carrier, count]) => ({ carrier, count }))
    .sort((left, right) => right.count - left.count)
    .slice(0, topN);
}
