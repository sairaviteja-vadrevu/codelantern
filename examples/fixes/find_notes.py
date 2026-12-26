def find_notes(author):
    return ['SELECT text FROM notes WHERE author = %s', [author]]
