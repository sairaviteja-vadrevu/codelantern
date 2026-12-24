// Prices in cents, so there are no strange decimals
export function total(items, voucher = 0) {
  const sum = items.reduce((all, item) => all + item.price * item.count, 0)
  return Math.max(0, sum - voucher)
}
