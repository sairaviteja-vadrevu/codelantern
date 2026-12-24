def news_time(friends, first):
    heard = set(first)
    telling = list(heard)
    minutes = 0

    while True:
        new = []
        for person in telling:
            for friend in friends[person]:
                if friend not in heard:
                    heard.add(friend)
                    new.append(friend)
        if not new:
            return minutes if len(heard) == len(friends) else -1
        telling = new
        minutes += 1
