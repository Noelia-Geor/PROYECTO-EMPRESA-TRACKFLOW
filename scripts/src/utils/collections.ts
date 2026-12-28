/**
 * Collection utilities: filtering, sorting, grouping arrays.
 * Generic utilities adaptable to any collection from domain models.
 */

/**
 * Predicate function type for filtering
 */
export type Predicate<T> = (item: T) => boolean;

/**
 * Comparator function for sorting
 */
export type Comparator<T> = (a: T, b: T) => number;

/**
 * Key extractor for grouping
 */
export type KeyExtractor<T, K> = (item: T) => K;

/**
 * Filter array by predicate
 * @param array Items to filter
 * @param predicate Returns true to keep item
 * @returns New array with matching items
 */
export function filter<T>(array: T[], predicate: Predicate<T>): T[] {
  return array.filter(predicate);
}

/**
 * Sort array using comparator
 * @param array Items to sort
 * @param comparator Comparison function
 * @returns New sorted array (original unchanged)
 */
export function sort<T>(array: T[], comparator: Comparator<T>): T[] {
  return [...array].sort(comparator);
}

/**
 * Sort ascending by numeric property
 * @param array Items to sort
 * @param keyFn Function extracting numeric value
 */
export function sortByNumber<T>(
  array: T[],
  keyFn: (item: T) => number
): T[] {
  return sort(array, (a, b) => keyFn(a) - keyFn(b));
}

/**
 * Sort ascending by string property
 * @param array Items to sort
 * @param keyFn Function extracting string value
 */
export function sortByString<T>(
  array: T[],
  keyFn: (item: T) => string
): T[] {
  return sort(array, (a, b) => keyFn(a).localeCompare(keyFn(b)));
}

/**
 * Sort descending by numeric property
 * @param array Items to sort
 * @param keyFn Function extracting numeric value
 */
export function sortByNumberDesc<T>(
  array: T[],
  keyFn: (item: T) => number
): T[] {
  return sort(array, (a, b) => keyFn(b) - keyFn(a));
}

/**
 * Sort descending by string property
 * @param array Items to sort
 * @param keyFn Function extracting string value
 */
export function sortByStringDesc<T>(
  array: T[],
  keyFn: (item: T) => string
): T[] {
  return sort(array, (a, b) => keyFn(b).localeCompare(keyFn(a)));
}

/**
 * Group array by key
 * @param array Items to group
 * @param keyFn Function extracting grouping key
 * @returns Map of key -> array of items
 */
export function groupBy<T, K extends string | number>(
  array: T[],
  keyFn: KeyExtractor<T, K>
): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  for (const item of array) {
    const key = keyFn(item);
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(item);
  }
  return groups;
}

/**
 * Group array by key and return as plain object
 * @param array Items to group
 * @param keyFn Function extracting grouping key
 * @returns Object of key -> array of items
 */
export function groupByObject<T, K extends string | number>(
  array: T[],
  keyFn: KeyExtractor<T, K>
): Record<K, T[]> {
  const groups = groupBy(array, keyFn);
  const result: Record<K, T[]> = {} as Record<K, T[]>;
  for (const [key, value] of groups) {
    result[key] = value;
  }
  return result;
}

/**
 * Chunk array into smaller arrays
 * @param array Items to chunk
 * @param size Size of each chunk
 * @returns Array of chunks
 */
export function chunk<T>(array: T[], size: number): T[][] {
  if (!Number.isInteger(size) || size <= 0) {
    throw new Error("Chunk size must be a positive integer");
  }
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

/**
 * Remove duplicates by identity
 * @param array Items to deduplicate
 * @returns New array with unique items
 */
export function unique<T>(array: T[]): T[] {
  return [...new Set(array)];
}

/**
 * Remove duplicates by key function
 * @param array Items to deduplicate
 * @param keyFn Function to extract comparison key
 * @returns New array with unique items (first occurrence kept)
 */
export function uniqueBy<T, K>(
  array: T[],
  keyFn: (item: T) => K
): T[] {
  const seen = new Set<K>();
  const result: T[] = [];
  for (const item of array) {
    const key = keyFn(item);
    if (!seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  }
  return result;
}

/**
 * Reverse array
 * @param array Items to reverse
 * @returns New reversed array
 */
export function reverse<T>(array: T[]): T[] {
  return [...array].reverse();
}

/**
 * Take first n items
 * @param array Items to slice
 * @param n Number of items to take
 */
export function take<T>(array: T[], n: number): T[] {
  return array.slice(0, Math.max(0, n));
}

/**
 * Skip first n items
 * @param array Items to slice
 * @param n Number of items to skip
 */
export function skip<T>(array: T[], n: number): T[] {
  return array.slice(Math.max(0, n));
}

/**
 * Find first item matching predicate
 * @param array Items to search
 * @param predicate Condition to match
 */
export function findFirst<T>(
  array: T[],
  predicate: Predicate<T>
): T | undefined {
  return array.find(predicate);
}

/**
 * Check if any item matches predicate
 * @param array Items to check
 * @param predicate Condition to match
 */
export function some<T>(
  array: T[],
  predicate: Predicate<T>
): boolean {
  return array.some(predicate);
}

/**
 * Check if all items match predicate
 * @param array Items to check
 * @param predicate Condition to match
 */
export function every<T>(
  array: T[],
  predicate: Predicate<T>
): boolean {
  return array.every(predicate);
}
