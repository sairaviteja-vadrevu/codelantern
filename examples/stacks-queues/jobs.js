// Do slow jobs one after another, oldest first.
export class Jobs {
  #waiting = []
  #busy = false

  constructor(work) { this.work = work }

  add(job) {
    this.#waiting.push(job) // join at the back
    this.#run()
  }

  async #run() {
    if (this.#busy) return
    this.#busy = true
    while (this.#waiting.length > 0) {
      const job = this.#waiting.shift() // leave from the front
      try {
        await this.work(job)
      } catch (error) {
        console.error('Job failed', job, error) // one bad job must not stop the rest
      }
    }
    this.#busy = false
  }
}
