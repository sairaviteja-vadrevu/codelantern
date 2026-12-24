import sys
from pathlib import Path


# How big is a folder? Its files, plus the size of every folder inside it.
def size(path: Path) -> int:
    # Do not follow links, so there are no endless loops
    if path.is_symlink() or not path.is_dir():
        return path.lstat().st_size
    return sum(size(child) for child in path.iterdir())  # it calls itself


if __name__ == '__main__':
    folder = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
    print(f'{size(folder) / 1_000_000:.1f} MB')
