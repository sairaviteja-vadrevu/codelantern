const letters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'

// 125 becomes "21": two 62s and one 1
export function encode(n) {
  let code = ''
  do {
    code = letters[n % 62] + code
    n = Math.floor(n / 62)
  } while (n > 0)
  return code
}

export function decode(code) {
  let n = 0
  for (const letter of code) n = n * 62 + letters.indexOf(letter)
  return n
}
