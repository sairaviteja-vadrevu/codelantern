def longest_mix(artists, kinds):
    songs = {}  # how many songs by each artist are in the window
    left = 0
    best = 0

    for right, artist in enumerate(artists):
        songs[artist] = songs.get(artist, 0) + 1

        while len(songs) > kinds:
            first = artists[left]
            songs[first] -= 1
            if songs[first] == 0:
                del songs[first]
            left += 1
        best = max(best, right - left + 1)
    return best
