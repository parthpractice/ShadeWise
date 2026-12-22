// Package a runnable local edition from an allowlist. Never copy workspace settings or keys.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { zipSync, unzipSync } from 'fflate'
import { Buffer } from 'node:buffer'
import assert from 'node:assert/strict'
const files = {}
for (const path of [
  'scripts/start-pro.mjs',
  'scripts/atlas-server.mjs',
  'Start Atlas Pro.cmd',
  'START-HERE.txt',
]) {
  const data = readFileSync(path)
  files[path] = path.endsWith('.cmd')
    ? Buffer.from(data.toString().replace(/\r?\n/g, '\r\n'))
    : data
}
for (const entry of readdirSync('dist', { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue
  const path = (entry.parentPath + '/' + entry.name).replaceAll('\\', '/')
  assert.match(
    path,
    /^dist\/(?:index\.html|decision\.html|atlas\.html|impact\.html|intelligence\.html|_headers|THIRD-PARTY\.txt|(?:assets|draco)\/[\w.-]+\.(?:js|css|wasm|woff2|png))$/,
  )
  files[path] = readFileSync(path)
}
const target = 'release/ShadeWise-Atlas-Pro.zip'
writeFileSync(target, zipSync(files, { level: 6 }))
const check = unzipSync(readFileSync(target))
assert.deepEqual(Object.keys(check).sort(), Object.keys(files).sort())
for (const path of Object.keys(files))
  assert.ok(files[path].equals(check[path]), 'Release mismatch in ' + path)
console.log('Verified ' + target + ' (' + Object.keys(files).length + ' files)')
