def pick_word(chances, dice):
    for word, chance in chances:
        if dice < chance:
            return word
        dice -= chance
    return chances[-1][0]
