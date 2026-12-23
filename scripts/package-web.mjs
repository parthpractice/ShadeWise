// Package only the built static application. Reject symlinks, source maps,
// unexpected files and missing relative references before writing the ZIP.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { zipSync, unzipSync } from 'fflate'
const entries = {}
function walk(prefix = '') {
  for (const entry of readdirSync('dist/' + prefix, { withFileTypes: true })) {
    const name = prefix + entry.name
    assert(!entry.isSymbolicLink(), 'Unexpected link in site build')
    if (entry.isDirectory()) {
      assert(['assets', 'draco'].includes(name), 'Unexpected build directory')
      walk(name + '/')
      continue
    }
    assert(
      entry.isFile() &&
        /^(?:(?:index|atlas|decision|impact|intelligence)\.html|_headers|THIRD-PARTY\.txt|(?:assets|draco)\/[a-z0-9_-]+\.(?:js|css|woff2|wasm))$/i.test(
          name,
        ),
      'Unexpected build output',
    )
    entries[name] = readFileSync('dist/' + name)
  }
}
walk()
for (const name of ['index', 'atlas', 'decision', 'impact', 'intelligence']) {
  const html = entries[name + '.html'].toString('utf8')
  assert(html.includes('Content-Security-Policy'))
  for (const [, path] of html.matchAll(/(?:src|href)="\.\/([^"]+)"/g))
    assert(Object.hasOwn(entries, path), 'Missing local asset')
}
assert(entries['index.html'].includes('data-decision'))
assert(entries['_headers'] && entries['THIRD-PARTY.txt'])
const output = 'release/ShadeWise-Enterprise-Web.zip'
writeFileSync(output, zipSync(entries, { level: 6 }))
const copy = unzipSync(readFileSync(output))
assert.deepEqual(Object.keys(copy).sort(), Object.keys(entries).sort())
for (const [name, b] of Object.entries(entries)) assert(b.equals(copy[name]))
console.log('Verified', Object.keys(entries).length, 'static deploy files in', output)
