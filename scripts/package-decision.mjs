// Optional presentation kit. Run after the production build and the walkthrough recording.
import { readFileSync, writeFileSync } from 'node:fs'
import { zipSync, unzipSync } from 'fflate'
import { Buffer } from 'node:buffer'
import assert from 'node:assert/strict'
const list = {
  'ShadeWise-Decision-Intelligence.html': readFileSync(
    'release/ShadeWise-Decision-Intelligence.html',
  ),
  'ShadeWise-Decision-Walkthrough.webm': readFileSync(
    'release/ShadeWise-Decision-Walkthrough.webm',
  ),
  'ShadeWise-School-Proposal.pdf': readFileSync('release/ShadeWise-School-Proposal.pdf'),
  'ShadeWise-Field-Sheet.pdf': readFileSync('release/ShadeWise-Field-Sheet.pdf'),
  'START-HERE.txt': readFileSync('docs/DECISION-START.txt'),
  'DECISION.md': Buffer.from(
    readFileSync('docs/DECISION.md', 'utf8').split('## Verification and delivery')[0],
  ),
  'THIRD-PARTY.txt': readFileSync('dist/THIRD-PARTY.txt'),
}
assert(list['ShadeWise-Decision-Intelligence.html'].includes('<html data-decision'))
assert.equal(list['ShadeWise-Decision-Walkthrough.webm'].subarray(0, 4).toString('hex'), '1a45dfa3')
for (const [name, b] of Object.entries(list))
  if (name.endsWith('.pdf')) assert.equal(b.subarray(0, 5).toString(), '%PDF-')
const name = 'release/ShadeWise-Decision-Intelligence-Demo.zip'
writeFileSync(name, zipSync(list, { level: 5 }))
const roundtrip = unzipSync(readFileSync(name))
assert.deepEqual(Object.keys(roundtrip).sort(), Object.keys(list).sort())
for (const [path, data] of Object.entries(list)) assert(Buffer.from(roundtrip[path]).equals(data))
console.log(
  'Verified the decision planner, proposal, field sheet, recording, starter notes, guide and notices in ' +
    name,
)
