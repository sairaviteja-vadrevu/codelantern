def score_answers(cases):
    if not cases:
        return 0
    right = sum(must.lower() in answer.lower() for must, answer in cases)
    return round(100 * right / len(cases))
