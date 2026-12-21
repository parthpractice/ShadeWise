// Optional presentation kit. Run after the production build and the walkthrough recording.
import { readFileSync, writeFileSync } from 'node:fs'
import { zipSync, unzipSync } from 'fflate'
import { Buffer } from 'node:buffer'
import assert from 'node:assert/strict'
const list = {
  'ShadeWise-Intelligence.html': readFileSync('release/ShadeWise-Intelligence.html'),
  'ShadeWise-Walkthrough.webm': readFileSync('release/ShadeWise-Walkthrough.webm'),
  'START-HERE.txt': readFileSync('docs/INTELLIGENCE-START.txt'),
  'INTELLIGENCE.md': Buffer.from(
    readFileSync('docs/INTELLIGENCE.md', 'utf8').split('## Verification and delivery')[0],
  ),
  'THIRD-PARTY.txt': readFileSync('dist/THIRD-PARTY.txt'),
}
assert(list['ShadeWise-Intelligence.html'].includes('<html data-impact data-intelligence'))
assert.equal(list['ShadeWise-Walkthrough.webm'].subarray(0, 4).toString('hex'), '1a45dfa3')
const name = 'release/ShadeWise-Intelligence-Demo.zip'
writeFileSync(name, zipSync(list, { level: 5 }))
const roundtrip = unzipSync(readFileSync(name))
assert.deepEqual(Object.keys(roundtrip).sort(), Object.keys(list).sort())
for (const [path, data] of Object.entries(list)) assert(Buffer.from(roundtrip[path]).equals(data))
console.log(
  'Verified the annual planner, recording, starter notes, guide and licence notices in ' + name,
)
