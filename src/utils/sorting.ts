export type SortDirection = 'asc' | 'desc';

/** True when every element is in order compared with the previous one. */
export function isSorted<T extends number | string>(values: readonly T[], direction: SortDirection): boolean {
  return values.every((value, i) => {
    if (i === 0) return true;
    const cmp = compare(values[i - 1], value);
    return direction === 'asc' ? cmp <= 0 : cmp >= 0;
  });
}

function compare(a: number | string, b: number | string): number {
  return typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b));
}

/** "$29.99" -> 29.99 */
export function parsePrice(text: string): number {
  const value = Number(text.replace(/[^0-9.]/g, ''));
  if (Number.isNaN(value)) throw new Error(`Cannot parse price from "${text}"`);
  return value;
}
