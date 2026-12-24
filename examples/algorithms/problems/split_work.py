def split_work(jobs, people, limit):
    big = sorted(jobs, reverse=True)  # the hardest to place come first
    hours = [0] * people

    def place(i):
        if i == len(big):
            return True
        # Two people with the same hours are the same to us, so try only one of them
        for load in set(hours):
            if load + big[i] <= limit:
                p = hours.index(load)
                hours[p] += big[i]
                if place(i + 1):
                    return True
                hours[p] -= big[i]
        return False

    return place(0)
