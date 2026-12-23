// Only deterministic fictional examples enter the shipped cache.
import { readFile, writeFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { analyseYear } from '../src/model/annual.ts'
import { district, optionsFor } from '../src/model/portfolio.ts'
const file = 'src/data/district.json'
const options = []
for (const study of district()) {
  const data = await analyseYear(study)
  options.push(optionsFor({ study, data }))
}
const content = JSON.stringify(options)
if (process.argv.includes('--write')) await writeFile(file, content + '\n')
else assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), options)
console.log(
  'Verified five fictional campus option sets',
  options.map((g) => g.length),
)
