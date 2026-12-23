// Materialise only the synthetic opening example. A study must match every
// project and settings field to qualify. User files never enter this script.
import { writeFile, readFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { school } from '../src/model/impactConfig.ts'
import { analyseYear } from '../src/model/annual.ts'
import { scenarios, recalculate } from '../src/model/investment.ts'
const s = school()
const pack = (d) => ({ plans: d.plans, ref: d.reference.key, caps: d.caps })
const samples = { base: pack(await analyseYear(s)) }
for (const row of scenarios(s)) {
  const data = await recalculate(s, row, async () => {})
  if (data) samples[row.id] = pack(data)
}
const file = 'src/data/school.json'
const content = JSON.stringify({ study: s, samples })
if (process.argv.includes('--write')) await writeFile(file, content + '\n')
else assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), JSON.parse(content))
console.log('Verified annual sample sets', Object.keys(samples), content.length, 'characters')
