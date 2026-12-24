# fewest[6] holds the fewest coins that make 6.
def fewest_coins(coins, amount):
    fewest = [0]

    for total in range(1, amount + 1):
        fewest.append(float('inf'))
        for coin in coins:
            if coin <= total:
                fewest[total] = min(fewest[total], fewest[total - coin] + 1)

    return -1 if fewest[amount] == float('inf') else fewest[amount]
