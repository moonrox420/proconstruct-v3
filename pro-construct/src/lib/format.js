/** Formatting helpers shared across views. */

/** Firestore Timestamp | {seconds} | Date | number -> locale date string. */
export function formatDate(ts) {
  const seconds = ts?.seconds ?? (typeof ts === 'number' ? ts / 1000 : null);
  if (seconds == null) {
    if (ts instanceof Date) return ts.toLocaleDateString();
    return 'Pending sync...';
  }
  return new Date(seconds * 1000).toLocaleDateString();
}

export function formatDateTime(ts) {
  const seconds = ts?.seconds ?? (typeof ts === 'number' ? ts / 1000 : null);
  if (seconds == null) return 'Pending sync...';
  return new Date(seconds * 1000).toLocaleString();
}

/** Format a number as USD with no decimals; gracefully handles non-numbers. */
export function formatCurrency(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n === 0) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n);
}

/** Convert a list of estimate docs to a CSV string. */
export function estimatesToCsv(estimate) {
  const rows = [['Item', 'Quantity', 'Notes']];
  (estimate.materials || []).forEach((m) => {
    rows.push([m.item ?? '', m.quantity ?? '', (m.notes ?? '').replace(/\n/g, ' ')]);
  });
  return rows
    .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\n');
}

/** Trigger a browser download of text content. */
export function downloadText(filename, content, mime = 'text/plain') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
