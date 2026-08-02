import { formatCurrency, estimatesToCsv, formatDate } from './format';

describe('formatCurrency', () => {
  it('formats USD with no decimals', () => {
    expect(formatCurrency(1500)).toBe('$1,500');
    expect(formatCurrency(42)).toBe('$42');
  });

  it('shows an em dash for zero / non-numeric', () => {
    expect(formatCurrency(0)).toBe('—');
    expect(formatCurrency('nope')).toBe('—');
  });
});

describe('estimatesToCsv', () => {
  it('emits a header row and escaped values', () => {
    const csv = estimatesToCsv({
      materials: [{ item: 'Concrete', quantity: '10 CY', notes: 'slab "A"' }],
    });
    const lines = csv.split('\n');
    expect(lines[0]).toBe('"Item","Quantity","Notes"');
    expect(lines[1]).toBe('"Concrete","10 CY","slab ""A"""');
  });

  it('handles an empty materials list', () => {
    expect(estimatesToCsv({})).toBe('"Item","Quantity","Notes"');
  });
});

describe('formatDate', () => {
  it('handles a missing timestamp', () => {
    expect(formatDate(null)).toBe('Pending sync...');
  });

  it('formats a Firestore-style timestamp', () => {
    const out = formatDate({ seconds: 1700000000 });
    expect(typeof out).toBe('string');
    expect(out).not.toBe('Pending sync...');
  });
});
