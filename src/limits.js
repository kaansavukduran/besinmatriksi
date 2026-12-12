import { getLanguage, L } from './i18n.js';

// An upper bound is not an amount. Keep the inequality even at low display precision.
export function reportedLimit(r, n, unit = true) {
  const limit = r.limits?.[n.key];
  if (limit == null || r.v[n.key] != null) return '';
  if (limit === 'trace') return L('Eser miktar');
  const amount = new Intl.NumberFormat(getLanguage(), { maximumSignificantDigits: 12 }).format(limit);
  return '< ' + amount + (unit ? ' ' + n.unit : '');
}
