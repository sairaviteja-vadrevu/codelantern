from dataclasses import dataclass


@dataclass
class Node:
    value: int
    left: 'Node | None' = None
    right: 'Node | None' = None


# Smaller goes left, bigger goes right.
def add(node, value):
    if node is None:
        return Node(value)
    if value < node.value:
        node.left = add(node.left, value)
    elif value > node.value:
        node.right = add(node.right, value)
    return node


def has(node, value):
    while node and node.value != value:
        node = node.left if value < node.value else node.right
    return node is not None


# Left side, then me, then right side. The values come out in order.
def in_order(node):
    if node:
        yield from in_order(node.left)
        yield node.value
        yield from in_order(node.right)
