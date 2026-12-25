const LOCALE = 'es';

/** "2026-08" → "ago 2026"; "2026-08-10" → "10 ago 2026". En UTC para no desplazar el día. */
export function formatDate(iso: string): string {
  const monthOnly = /^\d{4}-\d{2}$/.test(iso);
  return new Intl.DateTimeFormat(LOCALE, {
    ...(monthOnly ? {} : { day: 'numeric' }),
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  const time = new Intl.DateTimeFormat(LOCALE, { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' });
  return `${formatDate(iso)}, ${time.format(new Date(iso))} UTC`;
}

export const formatUsd = (value: number) =>
  `${new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0, useGrouping: true }).format(value)} USD`;

export const formatPercent = (value: number) =>
  `${new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 }).format(value)} %`;

export const formatBillions = (value: number) =>
  new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value);
