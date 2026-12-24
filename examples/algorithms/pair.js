// Prices go from cheap to dear. Find two that use up the budget exactly.
export function findPair(prices, budget) {
  let left = 0
  let right = prices.length - 1

  while (left < right) {
    const sum = prices[left] + prices[right]
    if (sum === budget) return [left, right]
    if (sum < budget) left++ // too little, so swap the cheap one for a dearer one
    else right-- // too much, so swap the dear one for a cheaper one
  }
  return null
}
