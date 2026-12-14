import type { CartItem, CheckoutTotals } from '../data/checkout-data';

export function parseMoneyToCents(value: string): number {
  const match = /\$(\d+)\.(\d{2})\s*$/.exec(value.trim());

  if (!match) {
    throw new Error(`Expected a USD amount with two decimal places, received: "${value}"`);
  }

  return Number(match[1]) * 100 + Number(match[2]);
}
export function calculateCheckoutTotals(
  items: readonly CartItem[],
  taxRateBasisPoints: number,
): CheckoutTotals {
  const itemTotalInCents = items.reduce(
    (total, item) => total + item.priceInCents * item.quantity,
    0,
  );
  const taxInCents = Math.round((itemTotalInCents * taxRateBasisPoints) / 10_000);

  return { itemTotalInCents, taxInCents, totalInCents: itemTotalInCents + taxInCents };
}
