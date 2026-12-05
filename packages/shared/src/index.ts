/** KES amount represented in integer cents (minor units). */
export type MoneyMinor = number;
export const KES_MINOR_UNITS_PER_UNIT = 100;

export function kesToMinorUnits(kes: number): MoneyMinor {
  if (!Number.isFinite(kes) || kes < 0) throw new Error("KES amount must be finite and non-negative.");
  const scaled = kes * KES_MINOR_UNITS_PER_UNIT;
  if (!Number.isSafeInteger(Math.round(scaled))) throw new Error("KES amount exceeds safe integer precision.");
  return Math.round(scaled);
}

export function formatKesFromMinorUnits(amountMinor: MoneyMinor): string {
  if (!Number.isSafeInteger(amountMinor)) throw new Error("Money minor units must be a safe integer.");
  return new Intl.NumberFormat("en-KE", {
    style: "currency", currency: "KES", minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amountMinor / KES_MINOR_UNITS_PER_UNIT);
}
