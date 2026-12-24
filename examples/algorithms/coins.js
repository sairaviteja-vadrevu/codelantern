// fewest[6] holds the fewest coins that make 6.
export function fewestCoins(coins, amount) {
  const fewest = [0]

  for (let sum = 1; sum <= amount; sum++) {
    fewest[sum] = Infinity
    for (const coin of coins) {
      if (coin <= sum) fewest[sum] = Math.min(fewest[sum], fewest[sum - coin] + 1)
    }
  }
  return fewest[amount] === Infinity ? -1 : fewest[amount]
}
