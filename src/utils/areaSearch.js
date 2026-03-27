/**
 * Searches for areas (regency + district) based on a query string.
 * Search is performed in a unified manner on joined regencies and districts data.
 * @param {string} query - search text
 * @param {Array<{code: string, name: string, type: 'regency'|'district', parentName: string, displayLabel: string}>} areas - joined regencies + districts data
 * @param {number} maxResults - total results limit, default 100
 * @returns {{ regencies: Array, districts: Array }} grouped results by type
 */
export function searchArea(query, areas, maxResults = 100) {
  if (!query || !query.trim()) {
    return { regencies: [], districts: [] };
  }

  const lowerQuery = query.toLowerCase();

  const matched = areas.filter(
    (area) =>
      area.type === 'district' &&
      (area.name.toLowerCase().includes(lowerQuery) ||
      area.parentName.toLowerCase().includes(lowerQuery))
  );

  const regencies = [];
  const districts = [];
  let total = 0;

  for (const area of matched) {
    if (total >= maxResults) break;

    districts.push(area);
    total++;
  }

  return { regencies, districts };
}
