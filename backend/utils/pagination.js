/**
 * Calculates pagination parameters from query params.
 * @param {object} query - Express req.query
 * @param {number} [maxLimit=50]
 * @returns {{ page: number, limit: number, offset: number }}
 */
function getPagination(query, maxLimit = 50) {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(maxLimit, Math.max(1, parseInt(query.limit) || 10));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

module.exports = { getPagination };
