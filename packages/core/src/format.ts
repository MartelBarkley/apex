import type { Gig, Money } from './model';

const symbol: Record<string, string> = { USD: '$', EUR: '€', GBP: '£', NGN: '₦' };

export function formatMoney(m: Money): string {
  const s = symbol[m.currency];
  const n = m.amount.toLocaleString('en-US');
  return s ? `${s}${n}` : `${n} ${m.currency}`;
}

/** "$800-1,200/day", "$600/day" or "Unpaid collaboration". Ranges use a hyphen, never a dash. */
export function formatPay(pay: Gig['pay']): string {
  if ('unpaid' in pay) return 'Unpaid collaboration';
  const per = pay.per === 'day' ? '/day' : '';
  if (!pay.max) return `${formatMoney(pay.min)}${per}`;
  return `${formatMoney(pay.min)}-${pay.max.amount.toLocaleString('en-US')}${per}`;
}

/** Feet and inches for US viewers; centimetres elsewhere. */
export function formatHeight(cm: number, units: 'us' | 'metric' = 'us'): string {
  if (units === 'metric') return `${cm} cm`;
  const totalIn = Math.round(cm / 2.54);
  return `${Math.floor(totalIn / 12)}'${totalIn % 12}"`;
}

export function formatDuration(sec: number): string {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

/** Two-digit editorial numbering: "01 / 05". */
export const editorialIndex = (i: number, total: number) => `${String(i + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
