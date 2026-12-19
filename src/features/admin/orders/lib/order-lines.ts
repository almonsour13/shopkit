export type PricedLine = {
    unitPrice: number;
    quantity: number;
};

/** Line total in pesos, rounded per cent so 3 x 19.99 is exactly 59.97. */
export const lineTotalFromPrice = (unitPrice: number, quantity: number) =>
    (Math.round(unitPrice * 100) * quantity) / 100;

export function summarizeLines(lines: PricedLine[]) {
    const totalCents = lines.reduce(
        (sum, line) => sum + Math.round(line.unitPrice * 100) * line.quantity,
        0,
    );

    return {
        count: lines.reduce((sum, line) => sum + line.quantity, 0),
        total: totalCents / 100,
        items: lines.length,
    };
}
