import { getProvinces, getRegencies, getDistricts } from 'virtual:idn-area-data';

/**
 * Loads and combines regency + district data from idn-area-data.
 * Resolves parentName from related province/regency data.
 * @returns {Promise<Array<{code: string, name: string, type: 'regency'|'district', parentName: string, displayLabel: string}>>} unified area data
 */
export async function loadAreaData() {
  const [provinces, regencies, districts] = await Promise.all([
    getProvinces(),
    getRegencies(),
    getDistricts(),
  ]);

  const provinceMap = new Map(provinces.map((p) => [p.code, p.name]));
  const regencyMap = new Map(regencies.map((r) => [r.code, r.name]));

  const regencyItems = regencies.map((r) => {
    const parentName = provinceMap.get(r.province_code) || '';
    return {
      code: r.code,
      name: r.name,
      type: 'regency',
      parentName,
      displayLabel: `${r.name}, ${parentName}`,
    };
  });

  const districtItems = districts.map((d) => {
    const parentName = regencyMap.get(d.regency_code) || '';
    return {
      code: d.code,
      name: d.name,
      type: 'district',
      parentName,
      displayLabel: `${d.name}, ${parentName}`,
    };
  });

  return [...regencyItems, ...districtItems];
}
