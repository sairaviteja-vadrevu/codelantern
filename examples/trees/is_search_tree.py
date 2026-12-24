from math import inf


# Every value must fit between the limits set by all the nodes above it.
def is_search_tree(node, low=-inf, high=inf):
    if node is None:
        return True
    if not low < node.value < high:
        return False
    return (is_search_tree(node.left, low, node.value)
            and is_search_tree(node.right, node.value, high))
