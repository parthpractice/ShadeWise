import { useEffect, useRef, useState } from 'react'
import { Pause, Play, ArrowLeft, ArrowRight, RotateCcw, X } from 'lucide-react'
import { best } from './model/annual.ts'
import { school, mature } from './model/impactConfig.ts'
import { isExample, schoolAnalysis } from './samples.ts'
import { valueOption } from './model/investment.ts'
import { assets, fmt, type InvestmentProps } from './Investment.tsx'
import { inr } from './ImpactDetails.tsx'
import { ImpactMap } from './ImpactMap.tsx'
import { clock } from './model/brief.ts'
const demo = school()
const budget = demo.settings.budget
const target = 25000
const stops = ['The brief', 'Shadows', 'Annual plan', 'Dependency', 'Cost', 'Decision']
const model = { data: schoolAnalysis(), fallback: schoolAnalysis('structure') }
export function Tour({ p, exit }: { p: InvestmentProps; exit: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [reduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [running, play] = useState(!reduced)
  const [time, seek] = useState(0)
  const same = isExample(p.study)
  const step = Math.min(5, Math.floor(time / 15))
  useEffect(() => {
    const node = ref.current!
    const trigger = document.activeElement
    node.showModal()
    return () => {
      node.close()
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus()
    }
  }, [])
  useEffect(() => {
    if (!running) return
    let last = performance.now()
    const timer = setInterval(() => {
      const now = performance.now(),
        elapsed = now - last
      last = now
      seek((t) => Math.min(90, t + elapsed / 1000))
    }, 200)
    const hide = () => {
      if (document.hidden) play(false)
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [running])
  useEffect(() => {
    if (time >= 90) play(false)
  }, [time])
  function jump(to: number) {
    play(false)
    seek(to * 15)
  }
  const a = best(model.data.plans, budget, 'volume')
  const b = best(model.fallback.plans, budget, 'volume')
  const v = valueOption(model.data.plans, a, target, budget)
  const minute =
    step === 1 && !reduced ? 480 + Math.floor((time - 15) * 32) : step === 1 ? 750 : 510
  const selected = step === 0 ? null : step === 3 ? b : step === 4 ? v?.option : a
  const link =
    same && p.cap === budget && p.goal === 'volume' && p.valid && Number(p.target) === target
  return (
    <dialog ref={ref} className="eTour" aria-label="Guided school demonstration" onCancel={exit}>
      <div className="iPair">
        <div className="eLabel">ShadeWise Enterprise · Fictional Bengaluru campus</div>
        <button aria-label="Close demonstration" className="iOutline" onClick={exit}>
          <X />
        </button>
      </div>
      {!v ? (
        <p role="alert">The sample options have changed. Check the annual results.</p>
      ) : (
        <>
          <div className="eSteps">
            {stops.map((title, i) => (
              <button
                key={i}
                aria-current={step === i ? 'step' : undefined}
                onClick={() => jump(i)}
              >
                {i + 1}. {title}
              </button>
            ))}
          </div>
          <div className="eShow">
            <div>
              <div className="eMap">
                <ImpactMap
                  study={demo}
                  minute={minute}
                  grown={selected?.items.map((i) => mature(i, demo.settings, 5)) ?? []}
                  clearances={step === 1 || step === 3}
                  numbered={step === 5}
                />
              </div>
              <p>
                15 April 2026 · {clock(minute)} IST ·{' '}
                {selected ? assets(selected) : 'Existing campus'} · north up
              </p>
            </div>
            <section aria-live="polite" aria-atomic="true">
              <div className="eLabel">
                Step {step + 1} of 6 · {stops[step]}
              </div>
              <h2>
                {
                  [
                    'Where should ₹2 lakh go?',
                    'Keep the court clear',
                    fmt(a.annual) + ' extra shaded hours',
                    'What if the roof is rejected?',
                    inr(v.ten) + ' less over ten years',
                    'Hold for redesign',
                  ][step]
                }
              </h2>
              <p>
                {
                  [
                    'Nila Public School wants 25,000 extra shaded person-hours across 200 days. Count shade when people use the space, from morning assembly to pickup.',
                    'Red outlines protect the court and paths. The design checks tree pits and support pads against activity zones. Compare shade at different times during the school day.',
                    'We compared ' +
                      model.data.plans.length +
                      ' layouts over twelve monthly dates. ' +
                      assets(a) +
                      ' cost ' +
                      inr(a.cost.upfront) +
                      '. At year five, this leaves a shortfall of ' +
                      fmt(target - a.annual) +
                      ' hours.',
                    'Remove cantilevers and repeat the search. The best remaining layout adds ' +
                      fmt(b.annual) +
                      ' hours, a ' +
                      ((1 - b.annual / a.annual) * 100).toFixed(1) +
                      '% drop. Verify the structure before committing funds.',
                    'One tree and the canopy retain ' +
                      (v.retained * 100).toFixed(2) +
                      '% of the gain. Save ' +
                      inr(v.upfront) +
                      ' upfront and ' +
                      inr(v.care) +
                      ' each year. The same structural dependency remains.',
                    'Neither design reaches the target. Review the structural supports, measure shadows on site and test a revised layout. The proposal records costs, quantities and the shortfall.',
                  ][step]
                }
              </p>
              {step === 1 && reduced && (
                <small>Reduced motion is on. The preview is held at lunchtime.</small>
              )}
              {step === 2 && (
                <div className="eMonths" aria-label="Monthly gains">
                  {a.monthly.map((m) => (
                    <span
                      key={m.date}
                      style={{
                        height:
                          (100 * m.people) / Math.max(...a.monthly.map((v) => v.people)) + '%',
                      }}
                      title={m.date + ' · ' + m.people.toFixed(1) + ' hours'}
                    />
                  ))}
                </div>
              )}
              {step === 4 && (
                <p>
                  <b>
                    {inr(a.cost.ten)} → {inr(v.option.cost.ten)}
                  </b>{' '}
                  including care at constant prices.
                </p>
              )}
              {step === 5 && (
                <button
                  className="iPrimary"
                  onClick={() => {
                    exit()
                    if (link) p.go('proposal')
                  }}
                >
                  {link ? 'Open the investment proposal' : 'Return to my study'} <ArrowRight />
                </button>
              )}
            </section>
          </div>
          <progress value={time} max="90" aria-label="Demonstration progress" />
          <div className="iPair ePlayback">
            <small>
              {Math.floor(time)} / 90 s · {time >= 90 ? 'Complete' : running ? 'Playing' : 'Paused'}
            </small>
            <div className="iActions">
              <button
                className="iOutline"
                onClick={() => {
                  seek(0)
                  play(!reduced)
                }}
              >
                <RotateCcw />
                Restart
              </button>
              <button className="iOutline" onClick={() => jump(step - 1)} disabled={!step}>
                <ArrowLeft />
                Back
              </button>
              <button
                className="iPrimary"
                onClick={() => {
                  if (time >= 90) seek(0)
                  play(!running)
                }}
              >
                {running ? (
                  <>
                    <Pause />
                    Pause
                  </>
                ) : (
                  <>
                    <Play />
                    {time >= 90 ? 'Replay' : 'Play'}
                  </>
                )}
              </button>
              <button className="iOutline" onClick={() => jump(step + 1)} disabled={step === 5}>
                Next <ArrowRight />
              </button>
            </div>
          </div>
        </>
      )}
    </dialog>
  )
}
