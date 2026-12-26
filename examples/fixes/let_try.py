def let_try(tries, most, wait):
    wrong, answers = {}, []
    for second, name, right in tries:
        recent = [t for t in wrong.get(name, []) if second - t < wait]
        if len(recent) >= most:
            answers.append('wait')
        elif right:
            recent = []
            answers.append('in')
        else:
            recent.append(second)
            answers.append('wrong')
        wrong[name] = recent
    return answers
