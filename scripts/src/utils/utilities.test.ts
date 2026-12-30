import assert from "node:assert/strict";
import test from "node:test";

import type {
  Carrier,
  Product,
  Shipment,
} from "../types/models.js";
import {
  binarySearchProductByWeight,
  calculateAverageShipmentDistance,
  calculateShippingCost,
  calculateTotalInventoryValue,
  countProductsByCategory,
  filterLowStockProducts,
  filterProductsByCategory,
  filterProductsByWarehouse,
  findProductBySKU,
  findShipmentById,
  findTopCarriers,
  groupShipmentsByStatus,
  scoreCarrierForShipment,
  selectBestCarrier,
  sortCarriersByReliability,
  sortProductsByStock,
  validateCarrier,
  validateProduct,
  validateShipment,
} from "../index.js";

const products: Product[] = [
  {
    sku: "SHOE-BLK-42",
    name: "Zapatillas Negras Running",
    category: "Fashion",
    weightKg: 0.8,
    dimensions: { lengthCm: 35, widthCm: 22, heightCm: 12 },
    warehouse: "Los Angeles",
    stockQuantity: 45,
    minStockThreshold: 20,
    unitCostUSD: 35,
    isFragile: false,
    status: "Active",
  },
  {
    sku: "LAPTOP-DELL-15",
    name: "Laptop Dell 15 pulgadas",
    category: "Electronics",
    weightKg: 2.3,
    dimensions: { lengthCm: 40, widthCm: 28, heightCm: 3 },
    warehouse: "Zaragoza",
    stockQuantity: 8,
    minStockThreshold: 10,
    unitCostUSD: 650,
    isFragile: true,
    status: "Low stock",
  },
  {
    sku: "PERFUME-COCO-50",
    name: "Perfume Coco 50ml",
    category: "Cosmetics",
    weightKg: 0.3,
    dimensions: { lengthCm: 12, widthCm: 8, heightCm: 15 },
    warehouse: "Los Angeles",
    stockQuantity: 120,
    minStockThreshold: 30,
    unitCostUSD: 85,
    isFragile: true,
    status: "Active",
  },
];

const carriers: Carrier[] = [
  {
    id: "CAR-UPS",
    name: "UPS",
    operatesIn: ["United States"],
    baseRateUSD: 5,
    ratePerKgUSD: 1.2,
    ratePerKmUSD: 0.05,
    avgDeliveryDays: 3,
    onTimeRate: 88,
    maxWeightKg: 30,
    handlesFragile: true,
    acceptsPriority: ["Standard", "Express"],
  },
  {
    id: "CAR-SEUR",
    name: "SEUR",
    operatesIn: ["Spain"],
    baseRateUSD: 6.5,
    ratePerKgUSD: 1.5,
    ratePerKmUSD: 0.08,
    avgDeliveryDays: 2,
    onTimeRate: 92,
    maxWeightKg: 25,
    handlesFragile: true,
    acceptsPriority: ["Standard", "Express", "Same-day"],
  },
  {
    id: "CAR-DHL",
    name: "DHL Express",
    operatesIn: ["United States", "Spain"],
    baseRateUSD: 12,
    ratePerKgUSD: 2,
    ratePerKmUSD: 0.1,
    avgDeliveryDays: 1,
    onTimeRate: 95,
    maxWeightKg: 50,
    handlesFragile: true,
    acceptsPriority: ["Express", "Same-day"],
  },
];

const shipment: Shipment = {
  id: "SH-2024-8821",
  sku: "LAPTOP-DELL-15",
  quantity: 1,
  origin: "Zaragoza",
  destination: {
    city: "Madrid",
    country: "Spain",
    postalCode: "28001",
    distanceKm: 320,
  },
  priority: "Express",
  declaredValueUSD: 650,
  carrier: null,
  status: "Pending",
  createdAt: new Date("2024-03-15"),
};

test("collection operations filter and sort without mutating", () => {
  assert.equal(filterProductsByWarehouse(products, "Los Angeles").length, 2);
  assert.equal(filterProductsByCategory(products, "Electronics").length, 1);
  assert.deepEqual(
    filterLowStockProducts(products).map((product) => product.sku),
    ["LAPTOP-DELL-15"]
  );

  const original = products.map((product) => product.stockQuantity);
  assert.deepEqual(
    sortProductsByStock(products, "asc").map((product) => product.stockQuantity),
    [8, 45, 120]
  );
  assert.deepEqual(products.map((product) => product.stockQuantity), original);

  assert.deepEqual(
    sortCarriersByReliability(carriers, "desc").map((carrier) => carrier.name),
    ["DHL Express", "SEUR", "UPS"]
  );
  assert.deepEqual(carriers.map((carrier) => carrier.name), ["UPS", "SEUR", "DHL Express"]);
});

test("search operations handle case, empty arrays and missing values", () => {
  assert.equal(findProductBySKU(products, "laptop-dell-15")?.name, "Laptop Dell 15 pulgadas");
  assert.equal(findProductBySKU(products, "missing"), null);
  assert.equal(findShipmentById([shipment], "SH-2024-8821"), shipment);
  assert.equal(findShipmentById([], "missing"), null);

  const sorted = [...products].sort((left, right) => left.weightKg - right.weightKg);
  assert.equal(binarySearchProductByWeight(sorted, 2.3), 2);
  assert.equal(binarySearchProductByWeight(sorted, 4), -1);
  assert.equal(binarySearchProductByWeight([], 1), -1);
});

test("shipping costs and carrier scoring use TrackFlow rules", () => {
  const laptop = products[1];
  const dhl = carriers[2];
  assert.equal(calculateShippingCost(shipment, laptop, dhl), 63.18);
  assert.equal(scoreCarrierForShipment(dhl, shipment, laptop), 98.5);
  assert.equal(scoreCarrierForShipment(carriers[0], shipment, laptop), 76.4);

  assert.deepEqual(
    selectBestCarrier(carriers, shipment, laptop),
    { carrier: carriers[0], score: 76.4, cost: 30.89 }
  );
  assert.equal(selectBestCarrier([], shipment, laptop), null);
});

test("reports aggregate inventory and shipments correctly", () => {
  assert.equal(calculateTotalInventoryValue(products), 16975);
  assert.equal(calculateAverageShipmentDistance([shipment]), 320);
  assert.equal(calculateAverageShipmentDistance([]), 0);

  const categories = countProductsByCategory(products);
  assert.equal(categories.Fashion, 1);
  assert.equal(categories.Electronics, 1);
  assert.equal(categories.Cosmetics, 1);
  assert.equal(categories.Home, 0);
  assert.equal(categories.Other, 0);

  const grouped = groupShipmentsByStatus([shipment]);
  assert.equal(grouped.Pending.length, 1);
  assert.equal(grouped.Assigned.length, 0);

  assert.deepEqual(
    findTopCarriers([
      { ...shipment, carrier: "DHL" },
      { ...shipment, carrier: "SEUR" },
      { ...shipment, carrier: "DHL" },
      { ...shipment, carrier: null },
    ], 2),
    [{ carrier: "DHL", count: 2 }, { carrier: "SEUR", count: 1 }]
  );
  assert.deepEqual(findTopCarriers([], 2), []);
  assert.deepEqual(findTopCarriers([shipment], 0), []);
});

test("validations apply product, shipment and carrier limits", () => {
  assert.equal(validateProduct(products[0]).valid, true);
  assert.equal(validateProduct({
    ...products[0],
    sku: "",
    weightKg: 101,
    stockQuantity: -1,
  }).valid, false);

  assert.equal(validateShipment(shipment).valid, true);
  assert.equal(validateShipment({
    ...shipment,
    quantity: 0,
    destination: { ...shipment.destination, distanceKm: -1 },
  }).valid, false);

  assert.equal(validateCarrier(carriers[0]).valid, true);
  assert.equal(validateCarrier({
    ...carriers[0],
    onTimeRate: 101,
    operatesIn: [],
  }).valid, false);
});
