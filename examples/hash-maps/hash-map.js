// A tiny hash map, to see how the real one works. In your app, use Map.
export class HashMap {
  #buckets = Array.from({ length: 8 }, () => [])
  size = 0

  // Turn the name into a hook number
  #hook(key) {
    let sum = 0
    for (const letter of key) sum = (sum * 31 + letter.codePointAt(0)) % 1_000_003
    return this.#buckets[sum % this.#buckets.length]
  }

  get(key) {
    // Two names can share a hook, so check the name as well
    return this.#hook(key).find((entry) => entry.key === key)?.value
  }

  set(key, value) {
    const hook = this.#hook(key)
    const entry = hook.find((e) => e.key === key)
    if (entry) { entry.value = value; return }
    hook.push({ key, value })
    this.size++
    if (this.size > this.#buckets.length) this.#grow()
  }

  // Too many cloaks for the hooks? Double the hooks and hang everything again.
  #grow() {
    const entries = this.#buckets.flat()
    this.#buckets = Array.from({ length: this.#buckets.length * 2 }, () => [])
    for (const entry of entries) this.#hook(entry.key).push(entry)
  }
}
