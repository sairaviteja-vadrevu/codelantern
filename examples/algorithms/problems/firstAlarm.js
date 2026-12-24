function firstAlarm(times, limit, seconds) {
  let left = 0

  for (let right = 0; right < times.length; right++) {
    while (times[right] - times[left] >= seconds) left++ // too long ago to count
    if (right - left + 1 > limit) return times[right]
  }
  return -1
}
