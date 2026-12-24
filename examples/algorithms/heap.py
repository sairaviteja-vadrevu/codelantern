# This is what Python's own `heapq` does for you. Use that one in real code.
# A heap is a list. Below heap[i] hang heap[2 * i + 1] and heap[2 * i + 2].
def push(heap, value):
    heap.append(value)  # the last free place
    i = len(heap) - 1
    while i > 0:
        above = (i - 1) // 2
        if heap[above] <= heap[i]:
            break  # the order is right again
        heap[above], heap[i] = heap[i], heap[above]
        i = above


def pop(heap):
    top = heap[0]
    last = heap.pop()
    if not heap:
        return top
    heap[0] = last  # the last one fills the hole
    i = 0
    while True:
        left, right = 2 * i + 1, 2 * i + 2
        small = i
        if left < len(heap) and heap[left] < heap[small]:
            small = left
        if right < len(heap) and heap[right] < heap[small]:
            small = right
        if small == i:
            return top
        heap[i], heap[small] = heap[small], heap[i]
        i = small
