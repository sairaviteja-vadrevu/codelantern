import pg from 'pg'

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })

// One line for each month, also for months in which nothing happened.
// `first` and `last` are the first days of a month, such as '2026-09-01'
export async function loansByMonth(first, last) {
  const { rows } = await pool.query(
    `SELECT to_char(m, 'YYYY-MM') AS month,
            count(l.id)::int AS loans,
            (count(l.id) FILTER (WHERE l.back IS NULL))::int AS still_out
     FROM generate_series($1::date, $2::date, interval '1 month') m
     LEFT JOIN loans l ON l.taken >= m AND l.taken < m + interval '1 month'
     GROUP BY m
     ORDER BY m`,
    [first, last],
  )
  return rows
}
