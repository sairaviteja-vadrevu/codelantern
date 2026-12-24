// A Map remembers the order things were added.
// So the first key is always the one used longest ago.
export class LRUCache {
  constructor(limit) {
    this.limit = limit
    this.map = new Map()
  }

  get(key) {
    if (!this.map.has(key)) return undefined
    const value = this.map.get(key)
    this.map.delete(key) // take it out and
    this.map.set(key, value) // put it back as the newest
    return value
  }

  set(key, value) {
    this.map.delete(key)
    this.map.set(key, value)
    if (this.map.size > this.limit) {
      const oldest = this.map.keys().next().value
      this.map.delete(oldest)
    }
  }
}
