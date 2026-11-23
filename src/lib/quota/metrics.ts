export function htmlToText(html: string) {
  return html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
}

export function parseQuotaDetail(html: string) {
  const text = htmlToText(html);
  const quantity = (label: string) => {
    const match = text.match(new RegExp(`${label} ([\\d.]+) (Kilogram|[A-Za-z]+)`));
    return match?.[1] ? { value: Number(match[1]), unit: match[2] } : null;
  };
  const date = (label: string) => {
    const match = text.match(new RegExp(`${label} (\\d{2})-(\\d{2})-(\\d{4})`));
    return match ? `${match[3]}-${match[2]}-${match[1]}` : null;
  };
  const initial = quantity('Initial amount');
  const balance = quantity('Balance');
  const validity = text.match(/Validity period (\d{2})-(\d{2})-(\d{4}) - (\d{2})-(\d{2})-(\d{4})/);
  const awaiting = text.match(/Total awaiting allocation \( indicative \) ([\d.]+)/);
  return {
    orderNumber: text.match(/Order number (\d{6})/)?.[1] ?? null,
    origin: text.match(/Origin (.+?) Initial amount/)?.[1] ?? null,
    start: validity ? `${validity[3]}-${validity[2]}-${validity[1]}` : null,
    end: validity ? `${validity[6]}-${validity[5]}-${validity[4]}` : null,
    initialKg: initial?.value ?? null,
    balanceKg: balance?.value ?? null,
    unit: balance?.unit ?? null,
    awaitingKg: awaiting?.[1] ? Number(awaiting[1]) : null,
    officialUpdate: date('Last TARIC update:') ?? date('Last tariff QUOTA update:'),
    lastAllocation: date('Last allocation date'),
    exhaustion: date('Exhaustion date'),
    critical: text.match(/Critical (Yes|No)/)?.[1] === 'Yes',
  };
}

export function computeMetrics(initial: number, remaining: number) {
  const utilized = initial - remaining;
  return { utilized, remaining, utilizationPct: initial > 0 ? utilized / initial * 100 : null };
}

export function benchmark(initial: number, utilized: number | null, start: string, referenceDays: number, reportDate: string | null) {
  const elapsed = reportDate ? Math.min(referenceDays, Math.max(0, Math.floor((Date.parse(`${reportDate}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86400000) + 1)) : 0;
  const percentage = elapsed / referenceDays * 100;
  const expected = initial * percentage / 100;
  const difference = utilized === null ? null : utilized - expected;
  const status = difference === null ? 'Not reported' : expected <= 0 || Math.abs(difference) <= expected * 0.1 ? 'On normal pace' : difference > 0 ? 'Above normal pace' : 'Below normal pace';
  return { expected, percentage, difference, elapsed, status };
}

export function historyBucket(date: string, period: 'daily' | 'weekly' | 'monthly') {
  if (period === 'daily') return date;
  if (period === 'monthly') return date.slice(0, 7);
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0, 10);
}