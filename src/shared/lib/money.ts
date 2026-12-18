// New: price math in whole cents. A plain `price * quantity` can drift
// (19.99 * 3 = 59.97 but 0.1 * 3 = 0.30000000000000004), and the server
// already totals orders in cents, so the storefront should agree to the cent.

/** price x quantity in pesos, rounded to the cent. */
export const lineAmount = (price: number | string, quantity: number) =>
    (Math.round(Number(price) * 100) * quantity) / 100;

/** Sum of peso amounts, added as cents. */
export const sumAmounts = (amounts: number[]) =>
    amounts.reduce((sum, amount) => sum + Math.round(amount * 100), 0) / 100;
