/**
 * Builds query params for paginated API requests.
 * @param {number} page
 * @param {number} limit
 * @param {string} [search]
 * @returns {object} params object for axios
 */
export function buildPaginationParams(page, limit, search = "") {
  const params = { page, limit };
  if (search?.trim()) params.search = search.trim();
  return params;
}

/**
 * Returns an array of page numbers to display (with ellipsis as null).
 * @param {number} current
 * @param {number} total
 * @returns {(number|null)[]}
 */
export function getPageRange(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [];
  pages.push(1);
  if (current > 3) pages.push(null); // ellipsis
  for (
    let i = Math.max(2, current - 1);
    i <= Math.min(total - 1, current + 1);
    i++
  ) {
    pages.push(i);
  }
  if (current < total - 2) pages.push(null); // ellipsis
  pages.push(total);
  return pages;
}
