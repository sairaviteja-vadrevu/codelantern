// With many servers, they must all count in one place. Here that is Redis.
// `redis` is a connected client from the "redis" package.
export function sharedLimit(redis, { limit, seconds }) {
  return async (caller, now = Date.now()) => {
    const slice = Math.floor(now / 1000 / seconds) // a new count every minute
    const key = `limit:${caller}:${slice}`

    // Both commands go together, so a key never stays forever
    const [count] = await redis.multi().incr(key).expire(key, seconds).exec()

    return {
      ok: count <= limit,
      left: Math.max(0, limit - count),
      retryAfter: Math.ceil((slice + 1) * seconds - now / 1000),
    }
  }
}
