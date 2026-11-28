export type PricedLine = { pricePaise: number; quantity: number };

export function calculateOrderTotal(lines: PricedLine[], discountPercent = 0): number {
  if (!lines.length) throw new Error("An order must contain at least one product.");
  if (!Number.isInteger(discountPercent) || discountPercent < 0 || discountPercent > 90) throw new Error("Discount percentage must be between 0 and 90.");
  const subtotal = lines.reduce((total, line) => {
    if (!Number.isSafeInteger(line.pricePaise) || line.pricePaise < 0 || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 10) {
      throw new Error("Order line is invalid.");
    }
    return total + line.pricePaise * line.quantity;
  }, 0);
  if (!Number.isSafeInteger(subtotal)) throw new Error("Order total is too large.");
  return Math.round(subtotal * (100 - discountPercent) / 100);
}
