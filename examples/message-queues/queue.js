import pg from 'pg'

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const MAX_TRIES = 5

// Pass the connection of an open transaction, and the job is saved
// together with the order: both, or neither.
export async function add(kind, data, db = pool) {
  await db.query('INSERT INTO jobs (kind, data) VALUES ($1, $2)', [kind, data])
}

// Take the oldest job and hide it from the others for one minute.
// If this worker crashes, the job shows up again by itself.
export async function take() {
  const { rows } = await pool.query(
    `UPDATE jobs SET tries = tries + 1, run_at = now() + interval '1 minute'
     WHERE id = (
       SELECT id FROM jobs
       WHERE done_at IS NULL AND run_at <= now() AND tries < $1
       ORDER BY run_at, id
       LIMIT 1
       FOR UPDATE SKIP LOCKED  -- two workers never take the same one
     )
     RETURNING id, kind, data, tries`,
    [MAX_TRIES],
  )
  return rows[0]
}

export async function done(job) {
  await pool.query('UPDATE jobs SET done_at = now() WHERE id = $1', [job.id])
}

// Try again later: after 2 seconds, then 4, then 8…
export async function failed(job, err) {
  await pool.query(
    `UPDATE jobs SET error = $2, run_at = now() + $3 * interval '1 second'
     WHERE id = $1`,
    [job.id, err.message, 2 ** job.tries],
  )
}
