# Changed a file, and want it back as it was in the last commit.
# Careful: your change is gone for good.
git restore spell.txt

# Added a file too early, and want to take it out of the next commit.
# The file itself stays as it is.
git restore --staged spell.txt

# Committed, and not pushed yet. Take the commit back and keep the work.
git reset --soft HEAD~1

# Pushed already. Make a new commit that does the opposite.
git revert --no-edit HEAD

# Lost a commit? Git keeps a list of everywhere you have been.
git reflog
