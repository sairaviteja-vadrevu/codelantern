def use_tickets(tries):
    newest, ended, answers = {}, set(), []
    for login, number in tries:
        good = login not in ended and number == newest.get(login, 1)
        if good:
            newest[login] = number + 1
        else:
            ended.add(login)
        answers.append(good)
    return answers
