import { useState } from 'react'
import { Download, Printer } from 'lucide-react'
import { fieldSummary } from './model/risk.ts'
import { clock } from './model/brief.ts'
import type { Checked } from './model/field.ts'
import { download } from './Files.tsx'

export function Validation({ rows }: { rows: Checked[] }) {
  const s = fieldSummary(rows)
  const [note, write] = useState('')
  const [consent, allow] = useState(false)
  const [outcome, choose] = useState('Needs discussion')
  return (
    <section className="dValidation">
      <h2>Field evidence</h2>
      <p>
        {s
          ? s.distinct +
            ' distinct observation times · mean absolute error ' +
            s.length.toFixed(2) +
            ' m and ' +
            s.angle.toFixed(1) +
            '° · largest length error ' +
            s.worst.toFixed(2) +
            ' m.'
          : 'No readings yet. You can print a blank observation sheet.'}
      </p>
      <p>
        {!s || s.distinct < 3
          ? 'Aim for three or more distinct times on the same level site.'
          : 'Review outliers and repeat the observations on a different day.'}{' '}
        These user-entered readings check pole shadows only.
      </p>
      <details className="fieldSteps">
        <summary>How to run a field test</summary>
        <ol>
          <li>
            With permission, use an open, level site. In Atlas, load that site, then use Study
            library → Use current Atlas site. Confirm coordinates and time zone before measuring.
          </li>
          <li>
            Stand a measured pole vertically. Check it with a level. Mark the base, then the tip of
            its shadow. Record the date and local time to the minute.
          </li>
          <li>
            Measure the distance along the ground and bearing from base to tip, clockwise from true
            north. Skip indistinct tips and near-zero shadows.
          </li>
          <li>
            Take morning, midday and afternoon readings before checking the model. Repeat on another
            day. Keep outliers and record possible causes.
          </li>
          <li>
            Compare errors with your tape and compass precision. Retain the full CSV privately. The
            anonymous summary omits site coordinates.
          </li>
        </ol>
      </details>
      <div className="iActions">
        <button className="iOutline" onClick={() => window.print()}>
          <Printer />
          Print field sheet
        </button>
        <button
          className="iOutline"
          disabled={!s}
          onClick={() =>
            download(
              'ShadeWise-field-summary.txt',
              [
                'ShadeWise | User-entered pole observations',
                'No site coordinates included.',
                'Mean absolute errors ' +
                  s?.length.toFixed(3) +
                  ' m and ' +
                  s?.angle.toFixed(2) +
                  ' degrees',
                'Date, local time, pole m, observed m, predicted m, absolute error m, bearing error degrees',
                ...rows.map((r) =>
                  [
                    r.date,
                    clock(r.minute),
                    r.height,
                    r.length,
                    r.predicted.toFixed(3),
                    r.error.toFixed(3),
                    r.angleError.toFixed(2),
                  ].join(', '),
                ),
                'Checks solar geometry on level ground only. No verification of neighbourhood heights, attendance or cooling.',
              ].join('\n'),
              'text/plain',
            )
          }
        >
          <Download />
          Anonymous summary
        </button>
      </div>
      <p>
        The original Field CSV includes exact coordinates. The summary leaves out coordinates and
        site names. Check dates and times before sharing.
      </p>
      <details className="fieldGuide">
        <summary>Get feedback from a planner</summary>
        <ol>
          <li>
            Ask a school administrator or facilities planner to choose a layout under the budget
            without coaching.
          </li>
          <li>Ask which uncertainty would change the decision and which evidence is missing.</li>
          <li>
            Record their answer with permission. Leave out names, contact details and precise
            locations.
          </li>
        </ol>
        <label>
          Decision
          <select value={outcome} onChange={(e) => choose(e.target.value)}>
            <option>Needs discussion</option>
            <option>Proceed to site survey</option>
            <option>Revise plan</option>
            <option>Do not proceed</option>
          </select>
        </label>
        <label>
          Anonymous feedback
          <textarea maxLength={1000} value={note} onChange={(e) => write(e.target.value)} />
        </label>
        <label className="iCheck">
          <input type="checkbox" checked={consent} onChange={(e) => allow(e.target.checked)} />I
          have permission to record this feedback.
        </label>
        <button
          className="iOutline"
          disabled={!consent || !note.trim()}
          onClick={() =>
            download(
              'ShadeWise-feedback.txt',
              'Planner feedback · entered locally\n' + outcome + '\n' + note.trim(),
              'text/plain',
            )
          }
        >
          <Download />
          Download feedback
        </button>
        <p>
          Download before changing tabs. Notes are held only while this view is open and are
          excluded from public reports.
        </p>
      </details>
      <div className="dFieldPaper">
        <h2>ShadeWise · Shadow observation sheet</h2>
        <p>
          Use a measured vertical pole on level ground in direct sunlight. Verify local coordinates
          and time zone in the planner. Measure from the pole base to the shadow tip. Use degrees
          clockwise from true north. Record uncertainty and any obstructions.
        </p>
        <p>Site reference _______________ Time zone ____________ Instrument ______________</p>
        <table>
          <thead>
            <tr>
              <th>Date / time</th>
              <th>Pole m</th>
              <th>Length m</th>
              <th>Bearing °</th>
              <th>Predicted m</th>
              <th>Length error m</th>
              <th>Bearing error °</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td>
                  {r.date} {clock(r.minute)}
                </td>
                <td>{r.height}</td>
                <td>{r.length}</td>
                <td>{r.bearing}</td>
                <td>{r.predicted.toFixed(2)}</td>
                <td>{r.error.toFixed(2)}</td>
                <td>{r.angleError.toFixed(1)}</td>
              </tr>
            ))}
            {Array.from({ length: 4 }, (_, i) => (
              <tr key={'blank' + i}>
                {Array.from({ length: 7 }, (_, j) => (
                  <td key={j}> </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          {s
            ? 'User-entered readings · mean absolute error ' +
              s.length.toFixed(2) +
              ' m and ' +
              s.angle.toFixed(1) +
              '°.'
            : 'No recorded measurements.'}{' '}
          Pole checks do not verify building heights or safety.
        </p>
        <p>
          Use a level surface and a vertical pole. Record at least three clear tips at different
          local times. Measure from base to tip clockwise from true north. Keep original
          observations and repeat on another day.
        </p>
        <p>Notes and uncertainty ___________________________________________</p>
      </div>
    </section>
  )
}
