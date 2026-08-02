/**
 * Pricing engine.
 *
 * The AI returns material quantities (e.g. "12.5 CY", "450 SF"). The model's own
 * dollar figure is unreliable, so we compute totals from an editable unit-cost
 * table the user controls. These defaults are deliberately conservative national
 * ballpark figures — EDIT THEM to your market via Settings.
 */

/** Default $/unit. Clearly placeholder rates — users override in Settings. */
export const DEFAULT_UNIT_COSTS = Object.freeze({
  CY: 185, // concrete, cubic yard (material + placement)
  SF: 4.25, // square foot (sheathing / general)
  LF: 6.5, // linear foot (pipe / trim / wire run)
  EA: 18, // each (device / fitting / fixture)
  BUNDLE: 42, // shingle bundle
  SQUARE: 125, // roofing square (100 SF)
  TON: 38, // aggregate / gravel, per ton
  ROLL: 55, // underlayment roll
  BOX: 95, // wire / fasteners box
  SHEET: 48, // OSB / plywood sheet
  HR: 65, // labor hour
});

/** Synonym map -> canonical unit key. */
const UNIT_SYNONYMS = {
  cy: 'CY',
  'cu yd': 'CY',
  'cu. yd': 'CY',
  'cubic yard': 'CY',
  'cubic yards': 'CY',
  sf: 'SF',
  sqft: 'SF',
  'sq ft': 'SF',
  'square foot': 'SF',
  'square feet': 'SF',
  lf: 'LF',
  'lin ft': 'LF',
  'linear foot': 'LF',
  'linear feet': 'LF',
  ea: 'EA',
  each: 'EA',
  unit: 'EA',
  units: 'EA',
  pcs: 'EA',
  pieces: 'EA',
  count: 'EA',
  ct: 'EA',
  bundle: 'BUNDLE',
  bundles: 'BUNDLE',
  bdl: 'BUNDLE',
  square: 'SQUARE',
  squares: 'SQUARE',
  sq: 'SQUARE',
  ton: 'TON',
  tons: 'TON',
  roll: 'ROLL',
  rolls: 'ROLL',
  box: 'BOX',
  boxes: 'BOX',
  sheet: 'SHEET',
  sheets: 'SHEET',
  hr: 'HR',
  hrs: 'HR',
  hour: 'HR',
  hours: 'HR',
};

/** Normalize a raw unit token to a canonical key, or null if unrecognized. */
export function normalizeUnit(token) {
  if (!token) return null;
  const clean = String(token)
    .toLowerCase()
    .replace(/[.()]/g, '')
    .trim();
  if (!clean) return null;
  if (UNIT_SYNONYMS[clean]) return UNIT_SYNONYMS[clean];
  // try first word (e.g. "bundles (15% waste)")
  const first = clean.split(/\s+/)[0];
  return UNIT_SYNONYMS[first] || (DEFAULT_UNIT_COSTS[first?.toUpperCase()] ? first.toUpperCase() : null);
}

/**
 * Parse a quantity string into a numeric value + canonical unit.
 * "1,250 LF" -> { value: 1250, unit: 'LF' }
 * "approx 8 bundles" -> { value: 8, unit: 'BUNDLE' }
 * "32" -> { value: 32, unit: null }
 */
export function parseQuantity(input) {
  const raw = String(input ?? '').trim();
  const match = raw.match(/-?[\d,]*\.?\d+/);
  const value = match ? parseFloat(match[0].replace(/,/g, '')) : NaN;
  let unit = null;
  if (match) {
    const after = raw.slice(match.index + match[0].length).trim();
    unit = normalizeUnit(after);
  }
  if (!unit) unit = normalizeUnit(raw);
  return { value: Number.isFinite(value) ? value : null, unit, raw };
}

/** Compute a single line's cost from quantity + unit-cost table. Returns 0 if not priceable. */
export function computeLineCost(material, costs = DEFAULT_UNIT_COSTS) {
  const { value, unit } = parseQuantity(material?.quantity);
  if (value == null || !unit) return 0;
  const rate = Number(costs[unit]);
  if (!Number.isFinite(rate)) return 0;
  return value * rate;
}

/**
 * Compute a takeoff total from its materials.
 * @returns {{ total: number, priced: number, count: number }}
 *  total = summed cost; priced = how many lines we could price; count = total lines
 */
export function computeTotal(materials = [], costs = DEFAULT_UNIT_COSTS) {
  let total = 0;
  let priced = 0;
  materials.forEach((m) => {
    const cost = computeLineCost(m, costs);
    if (cost > 0) {
      total += cost;
      priced += 1;
    }
  });
  return { total, priced, count: materials.length };
}

/** Merge stored overrides over defaults so newly-added default units always appear. */
export function mergeCosts(overrides) {
  return { ...DEFAULT_UNIT_COSTS, ...(overrides || {}) };
}
