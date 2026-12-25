def glue_pair(pieces, first, second):
    out, i = [], 0
    while i < len(pieces):
        if pieces[i:i + 2] == [first, second]:
            out.append(first + second)
            i += 2
        else:
            out.append(pieces[i])
            i += 1
    return out
