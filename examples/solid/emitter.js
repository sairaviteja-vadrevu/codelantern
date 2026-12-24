// The observer pattern: "tell me when it happens"
export class Emitter {
  #listeners = new Map()

  on(event, fn) {
    if (!this.#listeners.has(event)) this.#listeners.set(event, new Set())
    this.#listeners.get(event).add(fn)
    return () => this.#listeners.get(event).delete(fn) // call this to stop
  }

  emit(event, ...args) {
    // A copy, so that a listener may remove itself while we go through them
    for (const fn of [...(this.#listeners.get(event) ?? [])]) fn(...args)
  }
}
