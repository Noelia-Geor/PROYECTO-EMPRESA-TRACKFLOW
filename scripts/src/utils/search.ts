/**
 * Search utilities: linear search for unsorted, binary search for sorted arrays.
 * Optimized for logistics domain queries (inventory, shipments, returns).
 */

/**
 * Linear search result
 */
export interface SearchResult<T> {
  found: boolean;
  item?: T;
  index: number;
}

/**
 * Linear search for item in unsorted array
 * Time complexity: O(n)
 *
 * @param array Unsorted array to search
 * @param predicate Condition to match
 * @returns Search result with item and index, or found=false
 */
export function linearSearch<T>(
  array: T[],
  predicate: (item: T) => boolean
): SearchResult<T> {
  for (let i = 0; i < array.length; i++) {
    if (predicate(array[i])) {
      return { found: true, item: array[i], index: i };
    }
  }
  return { found: false, index: -1 };
}

/**
 * Find all matching items in unsorted array
 * Time complexity: O(n)
 *
 * @param array Unsorted array to search
 * @param predicate Condition to match
 * @returns Array of items and their indices
 */
export function linearSearchAll<T>(
  array: T[],
  predicate: (item: T) => boolean
): Array<{ item: T; index: number }> {
  const results: Array<{ item: T; index: number }> = [];
  for (let i = 0; i < array.length; i++) {
    if (predicate(array[i])) {
      results.push({ item: array[i], index: i });
    }
  }
  return results;
}

/**
 * Binary search for item in sorted array
 * Time complexity: O(log n)
 *
 * Array MUST be sorted by the comparator.
 * Returns the index where item was found, or negative insertion point - 1.
 *
 * @param array Sorted array to search
 * @param target Value to search for
 * @param comparator Function comparing target to array items
 * @returns Positive index if found, or -(insertion_point + 1) if not found
 */
export function binarySearch<T>(
  array: T[],
  target: T,
  comparator: (a: T, b: T) => number
): number {
  let left = 0;
  let right = array.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const cmp = comparator(target, array[mid]);

    if (cmp === 0) {
      return mid; // Found
    } else if (cmp < 0) {
      right = mid - 1;
    } else {
      left = mid + 1;
    }
  }

  // Not found; return negative insertion point - 1
  return -(left + 1);
}

/**
 * Binary search for numeric value
 * Time complexity: O(log n)
 *
 * Array MUST be sorted ascending.
 *
 * @param array Sorted numeric array
 * @param target Value to search
 * @returns Positive index if found, or -(insertion_point + 1) if not found
 */
export function binarySearchNumber(
  array: number[],
  target: number
): number {
  return binarySearch(array, target, (a, b) => a - b);
}

/**
 * Binary search for string value
 * Time complexity: O(log n)
 *
 * Array MUST be sorted ascending (lexicographic).
 *
 * @param array Sorted string array
 * @param target Value to search
 * @returns Positive index if found, or -(insertion_point + 1) if not found
 */
export function binarySearchString(
  array: string[],
  target: string
): number {
  return binarySearch(array, target, (a, b) => a.localeCompare(b));
}

/**
 * Binary search for numeric property
 * Time complexity: O(log n)
 *
 * Array MUST be sorted by the extracted property (ascending).
 *
 * @param array Sorted array
 * @param target Numeric value to search
 * @param keyFn Function extracting numeric value from item
 * @returns Positive index if found, or -(insertion_point + 1) if not found
 */
export function binarySearchByNumber<T>(
  array: T[],
  target: number,
  keyFn: (item: T) => number
): number {
  let left = 0;
  let right = array.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const value = keyFn(array[mid]);
    if (target === value) return mid;
    if (target < value) right = mid - 1;
    else left = mid + 1;
  }

  return -(left + 1);
}

/**
 * Binary search for string property
 * Time complexity: O(log n)
 *
 * Array MUST be sorted by the extracted property (ascending, lexicographic).
 *
 * @param array Sorted array
 * @param target String value to search
 * @param keyFn Function extracting string value from item
 * @returns Positive index if found, or -(insertion_point + 1) if not found
 */
export function binarySearchByString<T>(
  array: T[],
  target: string,
  keyFn: (item: T) => string
): number {
  let left = 0;
  let right = array.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const comparison = target.localeCompare(keyFn(array[mid]));
    if (comparison === 0) return mid;
    if (comparison < 0) right = mid - 1;
    else left = mid + 1;
  }

  return -(left + 1);
}

/**
 * Find range of indices matching range predicate
 * Useful for queries like "shipments between date X and Y"
 *
 * @param array Sorted array
 * @param predicate Returns true for items in range
 * @returns [startIndex, endIndex] or [-1, -1] if no match
 */
export function findRange<T>(
  array: T[],
  predicate: (item: T) => boolean
): [number, number] {
  let start = -1;
  let end = -1;

  for (let i = 0; i < array.length; i++) {
    if (predicate(array[i])) {
      if (start === -1) {
        start = i;
      }
      end = i;
    } else if (start !== -1) {
      break; // Assumes range is contiguous
    }
  }

  return start === -1 ? [-1, -1] : [start, end];
}
