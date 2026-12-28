import assert from "node:assert/strict";
import test from "node:test";

import {
  binarySearchByNumber,
  binarySearchByString,
  binarySearchNumber,
  binarySearchString,
  chunk,
  findFirst,
  groupBy,
  linearSearch,
  reverse,
  sort,
  sum,
  average,
  max,
  min,
  countBy,
  percentile,
  uniqueBy,
  validateClientContract,
  validateInventoryItem,
  validateReturn,
  validateShipment,
} from "../index.js";
import type {
  Client,
  InventoryItem,
  Return,
  Shipment,
} from "../index.js";

test("collections filter safely and sorting does not mutate", () => {
  const items = [{ id: 2, value: 20 }, { id: 1, value: 10 }, { id: 2, value: 30 }];
  const sorted = sort(items, (a, b) => a.id - b.id);

  assert.deepEqual(sorted.map((item) => item.id), [1, 2, 2]);
  assert.deepEqual(items.map((item) => item.id), [2, 1, 2]);
  assert.equal(findFirst(items, (item) => item.value === 30)?.id, 2);
  assert.equal(findFirst([], () => true), undefined);
  assert.equal(chunk([1, 2, 3], 2).length, 2);
  assert.throws(() => chunk([1], 0), /positive integer/);
  assert.throws(() => chunk([1], 1.5), /positive integer/);
  assert.deepEqual(reverse([1, 2, 3]), [3, 2, 1]);
});

test("collection grouping and duplicate removal handle repeated values", () => {
  const items = [
    { id: "a", category: "Spain" },
    { id: "b", category: "USA" },
    { id: "a", category: "Spain" },
  ];
  assert.equal(groupBy(items, (item) => item.category).get("Spain")?.length, 2);
  assert.deepEqual(uniqueBy(items, (item) => item.id).map((item) => item.id), ["a", "b"]);
});

test("linear and binary searches handle empty, found and missing values", () => {
  assert.equal(linearSearch([], () => true).found, false);
  assert.deepEqual(linearSearch([3, 1, 3], (value) => value === 3), {
    found: true,
    item: 3,
    index: 0,
  });
  assert.equal(binarySearchNumber([], 1), -1);
  assert.equal(binarySearchNumber([1, 3, 5, 7], 5), 2);
  assert.equal(binarySearchNumber([1, 3, 5, 7], 4), -3);
  assert.equal(binarySearchString(["DHL", "FedEx", "UPS"], "FedEx"), 1);
  assert.equal(binarySearchString(["DHL", "FedEx", "UPS"], "MRW"), -3);

  const carriers = [
    { name: "DHL", cost: 2 },
    { name: "FedEx", cost: 4 },
    { name: "UPS", cost: 6 },
  ];
  assert.equal(binarySearchByString(carriers, "FedEx", (item) => item.name), 1);
  assert.equal(binarySearchByNumber(
    carriers.map((item) => ({ cost: item.cost })),
    6,
    (item) => item.cost
  ), 2);
});

test("transformations handle empty arrays, duplicates and limits", () => {
  assert.equal(sum([], (item: number) => item), 0);
  assert.equal(average([], (item: number) => item), undefined);
  assert.equal(max([], (item: number) => item), undefined);
  assert.equal(min([], (item: number) => item), undefined);
  assert.equal(average([2, 4, 6], (item) => item), 4);
  assert.equal(max([2, 4, 6], (item) => item), 6);
  assert.equal(min([2, 4, 6], (item) => item), 2);

  const values = [10, 20, 20, 30];
  assert.deepEqual(countBy(values, (value) => value >= 20 ? "high" : "low"), {
    low: 1,
    high: 3,
  });
  assert.equal(percentile(values, 50, (value) => value), 20);
  assert.equal(percentile<number>([], 50, (value) => value), undefined);
  assert.throws(() => percentile(values, 101, (value) => value), /0 and 100/);
  assert.throws(() => percentile(values, Number.NaN, (value) => value), /0 and 100/);
});

test("business validations reject incomplete and incoherent data", () => {
  const client: Client = {
    id: "client-1",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
    name: "TrackFlow Client",
    country: "Spain",
    contactEmail: "invalid",
    returnRatePercentage: 101,
    contractStartDate: "2026-02-01T00:00:00Z",
    contractEndDate: "2026-01-01T00:00:00Z",
  };
  assert.equal(validateClientContract(client).valid, false);

  const inventory: InventoryItem = {
    id: "inventory-1",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
    skuId: "sku-1",
    warehouseLocation: "Zaragoza",
    quantity: 5,
    reserved: 6,
    available: 0,
  };
  assert.equal(validateInventoryItem(inventory).valid, false);

  const shipment: Shipment = {
    id: "shipment-1",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
    clientId: "client-1",
    consumerId: "consumer-1",
    items: [{ skuId: "sku-1", quantity: 0 }],
    originWarehouse: "Zaragoza",
    destinationCountry: "Spain",
    destinationAddress: "",
    status: "pending",
  };
  assert.equal(validateShipment(shipment).valid, false);

  const returnRequest: Return = {
    id: "return-1",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
    shipmentId: "shipment-1",
    consumerId: "consumer-1",
    clientId: "client-1",
    skuId: "sku-1",
    quantity: 0,
    reason: "",
    status: "inspected",
    requestedAt: "2026-02-01T00:00:00Z",
  };
  assert.equal(validateReturn(returnRequest).valid, false);
});
