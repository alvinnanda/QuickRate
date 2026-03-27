import { describe, it, expect } from 'vitest';
import { searchArea } from '../utils/areaSearch';

const mockAreas = [
  { code: '3201', name: 'KABUPATEN BOGOR', type: 'regency', parentName: 'JAWA BARAT', displayLabel: 'KABUPATEN BOGOR, JAWA BARAT' },
  { code: '3271', name: 'KOTA BOGOR', type: 'regency', parentName: 'JAWA BARAT', displayLabel: 'KOTA BOGOR, JAWA BARAT' },
  { code: '3201010', name: 'CIBINONG', type: 'district', parentName: 'KABUPATEN BOGOR', displayLabel: 'CIBINONG, KABUPATEN BOGOR' },
  { code: '3201020', name: 'GUNUNG PUTRI', type: 'district', parentName: 'KABUPATEN BOGOR', displayLabel: 'GUNUNG PUTRI, KABUPATEN BOGOR' },
  { code: '3171', name: 'KOTA JAKARTA PUSAT', type: 'regency', parentName: 'DKI JAKARTA', displayLabel: 'KOTA JAKARTA PUSAT, DKI JAKARTA' },
  { code: '3171010', name: 'GAMBIR', type: 'district', parentName: 'KOTA JAKARTA PUSAT', displayLabel: 'GAMBIR, KOTA JAKARTA PUSAT' },
  { code: '3573', name: 'KOTA MALANG', type: 'regency', parentName: 'JAWA TIMUR', displayLabel: 'KOTA MALANG, JAWA TIMUR' },
];

describe('searchArea', () => {
  it('returns empty results for empty query', () => {
    const result = searchArea('', mockAreas);
    expect(result).toEqual({ regencies: [], districts: [] });
  });

  it('returns empty results for whitespace-only query', () => {
    const result = searchArea('   ', mockAreas);
    expect(result).toEqual({ regencies: [], districts: [] });
  });

  it('filters by name case-insensitively (districts only)', () => {
    const result = searchArea('cibinong', mockAreas);
    expect(result.regencies).toHaveLength(0);
    expect(result.districts).toHaveLength(1);
    expect(result.districts[0].name).toBe('CIBINONG');
  });

  it('filters by parentName case-insensitively', () => {
    const result = searchArea('kabupaten bogor', mockAreas);
    expect(result.regencies).toHaveLength(0);
    expect(result.districts).toHaveLength(2);
    expect(result.districts.every((r) => r.parentName === 'KABUPATEN BOGOR')).toBe(true);
  });

  it('only matches districts, ignoring regencies by name', () => {
    const result = searchArea('KOTA MALANG', mockAreas);
    // KOTA MALANG exists as a regency but has no districts in mock data
    expect(result.regencies).toHaveLength(0);
    expect(result.districts).toHaveLength(0);
  });

  it('limits total results to maxResults', () => {
    const result = searchArea('bogor', mockAreas, 1);
    expect(result.districts).toHaveLength(1);
  });

  it('returns no results when query does not match', () => {
    const result = searchArea('zzzzz', mockAreas);
    expect(result.regencies).toHaveLength(0);
    expect(result.districts).toHaveLength(0);
  });
});
