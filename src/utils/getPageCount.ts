/**
 * Number of pages needed to show `totalItems` at `pageSize` per page.
 * Always at least 1, so an empty list still reads "Page 1 of 1".
 *
 */

export const getPageCount = (totalItems: number, pageSize: number): number =>
  Math.max(1, Math.ceil(totalItems / pageSize))
