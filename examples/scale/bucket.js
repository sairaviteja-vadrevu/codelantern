// Each caller has a bucket of tokens. A request costs one,
// and the bucket slowly fills up again.
export class RateLimiter {
  constructor({ size, perSecond, now = Date.now }) {
    Object.assign(this, { size, perSecond, now })
    this.buckets = new Map()
  }

  allow(caller) {
    const time = this.now()
    const b = this.buckets.get(caller) ?? { tokens: this.size, time }

    // Add what has dripped in since last time, but never overfill
    const refill = ((time - b.time) / 1000) * this.perSecond
    b.tokens = Math.min(this.size, b.tokens + refill)
    b.time = time
    this.buckets.set(caller, b)

    if (b.tokens < 1) return false
    b.tokens -= 1
    return true
  }
}
