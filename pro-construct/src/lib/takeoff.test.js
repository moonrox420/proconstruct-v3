import { validateAndRepairTakeoff } from './takeoff';

describe('validateAndRepairTakeoff', () => {
  it('parses fenced JSON from the model', () => {
    const raw =
      '```json\n{"materials":[{"item":"Concrete","quantity":"10 CY","notes":"slab"}],"total_est":1500}\n```';
    const result = validateAndRepairTakeoff(raw);
    expect(result.materials).toHaveLength(1);
    expect(result.materials[0]).toEqual({ item: 'Concrete', quantity: '10 CY', notes: 'slab' });
    expect(result.total_est).toBe(1500);
  });

  it('accepts already-parsed objects and fills missing fields', () => {
    const result = validateAndRepairTakeoff({ materials: [{ item: 'Rebar' }] });
    expect(result.materials[0]).toEqual({ item: 'Rebar', quantity: '', notes: '' });
    expect(result.total_est).toBe(0);
  });

  it('coerces non-string fields and drops empty rows', () => {
    const result = validateAndRepairTakeoff({ materials: [{}, { item: 'X', quantity: 5 }] });
    expect(result.materials).toEqual([{ item: 'X', quantity: '5', notes: '' }]);
  });

  it('repairs a non-array materials field', () => {
    expect(validateAndRepairTakeoff({ materials: 'nope' }).materials).toEqual([]);
  });

  it('never throws on garbage input', () => {
    expect(validateAndRepairTakeoff('not json at all')).toEqual({ materials: [], total_est: 0 });
    expect(validateAndRepairTakeoff(null)).toEqual({ materials: [], total_est: 0 });
  });
});
