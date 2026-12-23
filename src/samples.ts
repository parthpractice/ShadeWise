import raw from './data/school.json?raw'
import { budgetCurve, type Analysis, type AnnualPlan } from './model/annual.ts'
import { type StudyFile } from './model/impactConfig.ts'

type Packed = { plans: AnnualPlan[]; caps: number[]; ref: string }
const sample: { study: StudyFile; samples: Record<string, Packed> } = JSON.parse(raw)
const signature = JSON.stringify([sample.study.project, sample.study.settings])
export function isExample(study: StudyFile) {
  return (
    study.project.title === sample.study.project.title &&
    JSON.stringify([study.project, study.settings]) === signature
  )
}
export function schoolAnalysis(id = 'base'): Analysis {
  const { plans, caps, ref } = sample.samples[id]
  return {
    plans,
    caps,
    reference: plans.find((p) => p.key === ref)!,
    curve: budgetCurve(plans, caps),
  }
}
export function exampleChecks(study: StudyFile) {
  const values = new Map<string, Analysis>()
  if (isExample(study))
    for (const key of Object.keys(sample.samples))
      if (key !== 'base') values.set(key, schoolAnalysis(key))
  return values
}
