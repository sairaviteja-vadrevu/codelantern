import { lstat, readdir } from 'node:fs/promises'
import { join } from 'node:path'

// How big is a folder? Its files, plus the size of every folder inside it.
export async function size(path) {
  const info = await lstat(path) // lstat does not follow links, so no endless loops
  if (!info.isDirectory()) return info.size

  let total = 0
  for (const name of await readdir(path)) {
    total += await size(join(path, name)) // the function calls itself
  }
  return total
}

if (import.meta.main) {
  const bytes = await size(process.argv[2] ?? '.')
  console.log(`${(bytes / 1_000_000).toFixed(1)} MB`)
}
