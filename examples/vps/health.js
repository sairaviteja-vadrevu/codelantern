import { statfs } from 'node:fs/promises'
import os from 'node:os'
import express from 'express'

const app = express()
const percent = (part, whole) => Math.round((part / whole) * 100)

app.get('/health', async (req, res) => {
  const disk = await statfs('/')

  const report = {
    // Average number of programs wanting the CPU, for each core you have
    cpu: Number((os.loadavg()[0] / os.availableParallelism()).toFixed(2)),
    diskUsed: percent(disk.blocks - disk.bavail, disk.blocks),
    appMemoryMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
    upForMinutes: Math.round(process.uptime() / 60),
  }

  // A full disk stops databases and logs, so complain early
  const ok = report.diskUsed < 90
  res.status(ok ? 200 : 503).json({ ok, ...report })
})

// Only this machine can ask. The numbers are not for strangers.
app.listen(process.env.PORT ?? 3000, '127.0.0.1')
