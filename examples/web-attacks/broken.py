import sqlite3

db = sqlite3.connect(':memory:')
db.executescript("CREATE TABLE users (name TEXT, role TEXT); INSERT INTO users VALUES ('mira', 'pupil'), ('alder', 'teacher');")


def find_badly(name):
    return db.execute(f"SELECT name, role FROM users WHERE name = '{name}'").fetchall()


def find(name):
    return db.execute('SELECT name, role FROM users WHERE name = ?', (name,)).fetchall()


if __name__ == '__main__':
    typed = "x' OR '1'='1"
    print('Glued together:', find_badly(typed))  # everybody!
    print('As a value:    ', find(typed))  # nobody has that name
