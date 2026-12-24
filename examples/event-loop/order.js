console.log('1: normal code')

setTimeout(() => console.log('5: a timer, from the second basket'), 0)

Promise.resolve()
  .then(() => console.log('3: a promise, from the first basket'))
  .then(() => console.log('4: another promise. Still before the timer'))

console.log('2: more normal code')
