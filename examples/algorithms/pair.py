# Prices go from cheap to dear. Find two that use up the budget exactly.
def find_pair(prices, budget):
    left = 0
    right = len(prices) - 1

    while left < right:
        total = prices[left] + prices[right]
        if total == budget:
            return [left, right]
        if total < budget:
            left += 1  # too little, so swap the cheap one for a dearer one
        else:
            right -= 1  # too much, so swap the dear one for a cheaper one
    return None
