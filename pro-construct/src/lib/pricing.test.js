import {
  parseQuantity,
  normalizeUnit,
  computeLineCost,
  computeTotal,
  mergeCosts,
  DEFAULT_UNIT_COSTS,
} from './pricing';

describe('normalizeUnit', () => {
  it('maps synonyms to canonical units', () => {
    expect(normalizeUnit('sq ft')).toBe('SF');
    expect(normalizeUnit('CY')).toBe('CY');
    expect(normalizeUnit('bundles')).toBe('BUNDLE');
    expect(normalizeUnit('linear feet')).toBe('LF');
  });

  it('returns null for unknown units', () => {
    expect(normalizeUnit('widgets')).toBeNull();
    expect(normalizeUnit('')).toBeNull();
    expect(normalizeUnit(null)).toBeNull();
  });
});

describe('parseQuantity', () => {
  it('extracts value and unit', () => {
    expect(parseQuantity('12.5 CY')).toMatchObject({ value: 12.5, unit: 'CY' });
    expect(parseQuantity('1,250 LF')).toMatchObject({ value: 1250, unit: 'LF' });
    expect(parseQuantity('approx 8 bundles')).toMatchObject({ value: 8, unit: 'BUNDLE' });
  });

  it('handles numbers without units', () => {
    expect(parseQuantity('32')).toMatchObject({ value: 32, unit: null });
  });

  it('handles non-numeric input', () => {
    expect(parseQuantity('see notes')).toMatchObject({ value: null });
  });
});

describe('computeLineCost', () => {
  it('multiplies quantity by the unit rate', () => {
    expect(computeLineCost({ quantity: '10 CY' }, { CY: 100 })).toBe(1000);
  });

  it('returns 0 when not priceable', () => {
    expect(computeLineCost({ quantity: '5 widgets' }, { CY: 100 })).toBe(0);
    expect(computeLineCost({ quantity: 'n/a' })).toBe(0);
  });
});

describe('computeTotal', () => {
  it('sums priceable lines and reports coverage', () => {
    const result = computeTotal(
      [{ quantity: '10 CY' }, { quantity: '2 EA' }, { quantity: 'no number' }],
      { CY: 100, EA: 10 },
    );
    expect(result).toEqual({ total: 1020, priced: 2, count: 3 });
  });
});

describe('mergeCosts', () => {
  it('overlays overrides on defaults', () => {
    const merged = mergeCosts({ CY: 999 });
    expect(merged.CY).toBe(999);
    expect(merged.SF).toBe(DEFAULT_UNIT_COSTS.SF);
  });
});
