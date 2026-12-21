// Optional presentation kit. Run after the production build and the walkthrough recording.
import { readFileSync, writeFileSync } from 'node:fs'
import { zipSync, unzipSync } from 'fflate'
import { Buffer } from 'node:buffer'
import assert from 'node:assert/strict'
const list = {
  'ShadeWise-Impact.html': readFileSync('release/ShadeWise-Impact.html'),
  'ShadeWise-Walkthrough.webm': readFileSync('release/ShadeWise-Walkthrough.webm'),
  'START-HERE.txt': readFileSync('docs/IMPACT-START.txt'),
  'IMPACT.md': Buffer.from(
    readFileSync('docs/IMPACT.md', 'utf8').split('## Verification and delivery')[0],
  ),
  'THIRD-PARTY.txt': readFileSync('dist/THIRD-PARTY.txt'),
}
assert(list['ShadeWise-Impact.html'].includes('<html data-impact'))
assert.equal(list['ShadeWise-Walkthrough.webm'].subarray(0, 4).toString('hex'), '1a45dfa3')
const name = 'release/ShadeWise-Impact-Demo.zip'
writeFileSync(name, zipSync(list, { level: 5 }))
const roundtrip = unzipSync(readFileSync(name))
assert.deepEqual(Object.keys(roundtrip).sort(), Object.keys(list).sort())
for (const [path, data] of Object.entries(list)) assert(Buffer.from(roundtrip[path]).equals(data))
console.log(
  'Verified the standalone app, recording, starter notes, guide and licence notices in ' + name,
)
