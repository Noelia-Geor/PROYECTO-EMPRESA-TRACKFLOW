/**
 * Data transformations: counts, sums, max, min, averages.
 * Useful for dashboards, reports, and logistics analytics.
 */

/**
 * Count items matching predicate
 * @param array Items to count
 * @param predicate Optional condition; if omitted counts all
 */
export function count<T>(
  array: T[],
  predicate?: (item: T) => boolean
): number {
  if (!predicate) return array.length;
  return array.filter(predicate).length;
}

/**
 * Count items by category (via key extractor)
 * @param array Items to count
 * @param keyFn Function extracting category key
 * @returns Object with counts per category
 */
export function countBy<T, K extends string | number>(
  array: T[],
  keyFn: (item: T) => K
): Record<K, number> {
  const counts: Record<K, number> = {} as Record<K, number>;
  for (const item of array) {
    const key = keyFn(item);
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}

/**
 * Sum numeric values
 * @param array Items to sum
 * @param keyFn Function extracting numeric value
 */
export function sum<T>(
  array: T[],
  keyFn: (item: T) => number
): number {
  return array.reduce((total, item) => total + keyFn(item), 0);
}

/**
 * Sum numeric values by category
 * @param array Items to sum
 * @param categoryFn Function extracting category
 * @param valueFn Function extracting numeric value
 * @returns Object with sums per category
 */
export function sumBy<T, K extends string | number>(
  array: T[],
  categoryFn: (item: T) => K,
  valueFn: (item: T) => number
): Record<K, number> {
  const sums: Record<K, number> = {} as Record<K, number>;
  for (const item of array) {
    const category = categoryFn(item);
    const value = valueFn(item);
    sums[category] = (sums[category] || 0) + value;
  }
  return sums;
}

/**
 * Find maximum value
 * @param array Items to search
 * @param keyFn Function extracting numeric value
 * @returns Maximum value or undefined if array empty
 */
export function max<T>(
  array: T[],
  keyFn: (item: T) => number
): number | undefined {
  if (array.length === 0) return undefined;
  return Math.max(...array.map(keyFn));
}

/**
 * Find maximum value and return item
 * @param array Items to search
 * @param keyFn Function extracting numeric value
 * @returns Item with maximum value or undefined
 */
export function maxItem<T>(
  array: T[],
  keyFn: (item: T) => number
): T | undefined {
  if (array.length === 0) return undefined;
  let maxVal = keyFn(array[0]);
  let maxItem = array[0];
  for (let i = 1; i < array.length; i++) {
    const val = keyFn(array[i]);
    if (val > maxVal) {
      maxVal = val;
      maxItem = array[i];
    }
  }
  return maxItem;
}

/**
 * Find minimum value
 * @param array Items to search
 * @param keyFn Function extracting numeric value
 * @returns Minimum value or undefined if array empty
 */
export function min<T>(
  array: T[],
  keyFn: (item: T) => number
): number | undefined {
  if (array.length === 0) return undefined;
  return Math.min(...array.map(keyFn));
}

/**
 * Find minimum value and return item
 * @param array Items to search
 * @param keyFn Function extracting numeric value
 * @returns Item with minimum value or undefined
 */
export function minItem<T>(
  array: T[],
  keyFn: (item: T) => number
): T | undefined {
  if (array.length === 0) return undefined;
  let minVal = keyFn(array[0]);
  let minItem = array[0];
  for (let i = 1; i < array.length; i++) {
    const val = keyFn(array[i]);
    if (val < minVal) {
      minVal = val;
      minItem = array[i];
    }
  }
  return minItem;
}

/**
 * Calculate average value
 * @param array Items to average
 * @param keyFn Function extracting numeric value
 * @returns Average or undefined if array empty
 */
export function average<T>(
  array: T[],
  keyFn: (item: T) => number
): number | undefined {
  if (array.length === 0) return undefined;
  return sum(array, keyFn) / array.length;
}

/**
 * Calculate average by category
 * @param array Items to average
 * @param categoryFn Function extracting category
 * @param valueFn Function extracting numeric value
 * @returns Object with averages per category
 */
export function averageBy<T, K extends string | number>(
  array: T[],
  categoryFn: (item: T) => K,
  valueFn: (item: T) => number
): Record<K, number> {
  const sums: Record<K, number> = {} as Record<K, number>;
  const counts: Record<K, number> = {} as Record<K, number>;

  for (const item of array) {
    const category = categoryFn(item);
    const value = valueFn(item);
    sums[category] = (sums[category] || 0) + value;
    counts[category] = (counts[category] || 0) + 1;
  }

  const averages: Record<K, number> = {} as Record<K, number>;
  for (const category in sums) {
    averages[category] = sums[category] / counts[category];
  }
  return averages;
}

/**
 * Calculate percentile value
 * @param array Items to analyze
 * @param percentile Value 0-100
 * @param keyFn Function extracting numeric value
 * @returns Percentile value or undefined if array empty
 */
export function percentile<T>(
  array: T[],
  percentile: number,
  keyFn: (item: T) => number
): number | undefined {
  if (array.length === 0) return undefined;
  if (!Number.isFinite(percentile) || percentile < 0 || percentile > 100) {
    throw new Error("Percentile must be between 0 and 100");
  }

  const sorted = [...array]
    .map((item) => keyFn(item))
    .sort((a, b) => a - b);
  const index = Math.ceil((percentile / 100) * sorted.length) - 1;
  return sorted[Math.max(0, index)];
}

/**
 * Calculate frequency distribution
 * @param array Items to analyze
 * @param keyFn Function extracting value
 * @returns Map of value -> count
 */
export function frequency<T, K extends string | number>(
  array: T[],
  keyFn: (item: T) => K
): Map<K, number> {
  const freq = new Map<K, number>();
  for (const item of array) {
    const key = keyFn(item);
    freq.set(key, (freq.get(key) || 0) + 1);
  }
  return freq;
}

/**
 * Transform array to object indexed by key
 * @param array Items to index
 * @param keyFn Function extracting key
 * @returns Object with key -> item mapping
 */
export function indexBy<T, K extends string | number>(
  array: T[],
  keyFn: (item: T) => K
): Record<K, T> {
  const index: Record<K, T> = {} as Record<K, T>;
  for (const item of array) {
    const key = keyFn(item);
    index[key] = item;
  }
  return index;
}

/**
 * Map array to new array via transformation function
 * @param array Items to map
 * @param mapFn Transformation function
 * @returns New array with transformed items
 */
export function map<T, R>(
  array: T[],
  mapFn: (item: T, index: number) => R
): R[] {
  return array.map(mapFn);
}

/**
 * Reduce array to single value
 * @param array Items to reduce
 * @param reduceFn Accumulator function
 * @param initialValue Starting value
 */
export function reduce<T, R>(
  array: T[],
  reduceFn: (accumulator: R, item: T, index: number) => R,
  initialValue: R
): R {
  return array.reduce(reduceFn, initialValue);
}
