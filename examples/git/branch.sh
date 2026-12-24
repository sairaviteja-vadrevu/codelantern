# Start from the newest main version
git switch main
git pull

# Make a copy to play with
git switch -c singing-star

# Change some files, then look at what you changed
git status
git diff

# Save a picture, with a note that says why
git add spell.txt
git commit -m "Let one star sing"

# Send the branch, then open a pull request so somebody can review it
git push -u origin singing-star
