/**
 * Defensive validation + repair of AI takeoff output.
 *
 * Gemini is asked for strict JSON, but models occasionally wrap it in code
 * fences, omit fields, or return slightly malformed shapes. This normalizes any
 * input into a guaranteed-safe { materials: [{item, quantity, notes}], total_est }
 * so the UI never crashes on bad data.
 */

function stripCodeFences(text) {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

function coerceString(value) {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return '';
}

function normalizeMaterial(entry) {
  if (typeof entry === 'string') {
    return { item: entry, quantity: '', notes: '' };
  }
  if (entry && typeof entry === 'object') {
    return {
      item: coerceString(entry.item ?? entry.name ?? entry.material),
      quantity: coerceString(entry.quantity ?? entry.qty ?? entry.amount),
      notes: coerceString(entry.notes ?? entry.note ?? entry.detail),
    };
  }
  return null;
}

/**
 * @param {unknown} raw  string (possibly fenced JSON) or already-parsed object
 * @returns {{ materials: Array<{item:string,quantity:string,notes:string}>, total_est: number }}
 */
export function validateAndRepairTakeoff(raw) {
  let data = raw;

  if (typeof raw === 'string') {
    try {
      data = JSON.parse(stripCodeFences(raw));
    } catch {
      data = {};
    }
  }

  if (!data || typeof data !== 'object') data = {};

  const sourceList = Array.isArray(data.materials)
    ? data.materials
    : Array.isArray(data.items)
      ? data.items
      : [];

  const materials = sourceList
    .map(normalizeMaterial)
    .filter((m) => m && (m.item || m.quantity));

  const totalNum = Number(data.total_est ?? data.total ?? data.estimate);

  return {
    materials,
    total_est: Number.isFinite(totalNum) ? totalNum : 0,
  };
}
