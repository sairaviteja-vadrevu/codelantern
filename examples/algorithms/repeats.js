// The list is sorted, so repeats sit next to each other.
export function removeRepeats(list) {
  let keep = 0 // everything before this spot is finished

  for (let read = 0; read < list.length; read++) {
    if (keep === 0 || list[read] !== list[keep - 1]) {
      list[keep] = list[read]
      keep++
    }
  }
  list.length = keep // cut off what is left over
  return list
}
