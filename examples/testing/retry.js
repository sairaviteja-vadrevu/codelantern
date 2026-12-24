// Tries again when it fails. `wait` comes from outside,
// so a test does not have to wait for real.
export async function retry(work, { times = 3, wait }) {
  for (let i = 1; ; i++) {
    try {
      return await work()
    } catch (err) {
      if (i === times) throw err
      await wait(i * 1000)
    }
  }
}
