from string import ascii_lowercase, ascii_uppercase, digits

letters = digits + ascii_uppercase + ascii_lowercase


# 125 becomes "21": two 62s and one 1
def encode(n):
    code = ''
    while True:
        n, rest = divmod(n, 62)
        code = letters[rest] + code
        if n == 0:
            return code


def decode(code):
    n = 0
    for letter in code:
        n = n * 62 + letters.index(letter)
    return n
