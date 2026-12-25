import heapq


def nearest_books(books, me, k):
    x, y = me
    near = lambda i: ((books[i][0] - x) ** 2 + (books[i][1] - y) ** 2, i)
    return heapq.nsmallest(k, range(len(books)), key=near)
