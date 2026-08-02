import { Layers, Home, Droplets, Hammer, Zap } from 'lucide-react';

/**
 * Trade dictionary. `icon` is a Lucide component reference — render it as
 * <trade.icon size={20} /> wherever needed.
 *
 * @typedef {Object} TradeConfig
 * @property {string} id
 * @property {string} name
 * @property {React.ComponentType} icon
 * @property {string} accent  Tailwind text color class
 * @property {string} prompt  Estimator instructions sent to the AI
 */

/** @type {Record<string, TradeConfig>} */
export const TRADES = Object.freeze({
  foundation: {
    id: 'foundation',
    name: 'Foundations',
    icon: Layers,
    accent: 'text-blue-400',
    prompt: `Expert structural foundation estimator mode. Analyze blueprint for:
- Concrete volume (CY): footings, stem walls, slabs (L x W x D / 27)
- Rebar: #3-#6 bars with 40-diameter lap splice allowance
- Anchor bolts: count and spacing per code
- Formwork: SF of contact area
- Gravel base: tons at 4-6" depth
Add 5-7% concrete waste. Output JSON: { "materials": [{ "item": string, "quantity": string, "notes": string }], "total_est": number }`,
  },
  roofing: {
    id: 'roofing',
    name: 'Roofing',
    icon: Home,
    accent: 'text-slate-300',
    prompt: `Expert roofer mode. Analyze roof plan:
- Squares: total area / 100 (account for pitch multiplier)
- Shingles: bundles/squares + 15% waste
- Underlayment: synthetic rolls
- Ice & water shield: valleys, eaves (LF)
Output JSON: { "materials": [{ "item": string, "quantity": string, "notes": string }], "total_est": number }`,
  },
  plumbing: {
    id: 'plumbing',
    name: 'Plumbing',
    icon: Droplets,
    accent: 'text-emerald-400',
    prompt: `Master plumber rough-in mode. Analyze for:
- DWV: PVC pipe (4", 3", 2", 1.5") linear feet
- Fittings: sanitary tees, wyes, 90s, 45s
- Supply: PEX hot/cold runs in LF
Output JSON: { "materials": [{ "item": string, "quantity": string, "notes": string }], "total_est": number }`,
  },
  framing: {
    id: 'framing',
    name: 'Framing',
    icon: Hammer,
    accent: 'text-amber-400',
    prompt: `Expert framer mode. Analyze for:
- Stud count: 2x4 and 2x6 by wall layout
- Header schedule by openings
- Beams and posts from structural notes
- Sheathing area (OSB/plywood) in SF
Output JSON: { "materials": [{ "item": string, "quantity": string, "notes": string }], "total_est": number }`,
  },
  electrical: {
    id: 'electrical',
    name: 'Electrical',
    icon: Zap,
    accent: 'text-yellow-400',
    prompt: `Master electrician mode. Analyze blueprint for:
- Device counts: outlets, switches, fixtures
- Panel and subpanel locations
- Circuit schedule assumptions and homeruns
- Wire runs (LF) by major branch circuits
Output JSON: { "materials": [{ "item": string, "quantity": string, "notes": string }], "total_est": number }`,
  },
});

export const TRADE_LIST = Object.values(TRADES);

/**
 * Safe lookup with a sensible default (never throws in the UI path).
 * @param {string} id
 * @returns {TradeConfig}
 */
export function getTradeConfig(id) {
  return TRADES[id] || TRADES.foundation;
}
