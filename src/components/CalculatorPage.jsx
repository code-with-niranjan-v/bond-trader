import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { apiPost } from '../api.js'
import DealSelectors from './DealSelectors.jsx'
import FormulaResult from './FormulaResult.jsx'

function numericDefault(...values) {
  return values.find((value) => value != null && value !== '' && Number.isFinite(Number(value)))
}

function FormulaCalculator({ formula, context }) {
  const { dealId, tranches, trancheName, pools } = context
  const tranche = tranches.find((item) => String(item.tranche_name) === trancheName)
  const pool = pools[0]
  const defaults = {
    balance_prior: numericDefault(tranche?.balance, pool?.balance),
    balance: numericDefault(pool?.balance, tranche?.balance),
    beginning_balance: numericDefault(pool?.balance, tranche?.balance),
    coupon_pct: numericDefault(tranche?.coupon_pct, tranche?.fixed_int_rate_pct),
    coupon: numericDefault(tranche?.coupon_pct, tranche?.fixed_int_rate_pct),
    wac_pct: numericDefault(pool?.wac_pct, pool?.net_rate_pct),
    remaining_term_months: numericDefault(pool?.remaining_term),
  }
  const [edits, setEdits] = useState({})
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const values = Object.fromEntries(formula.fields.map((field) => [
    field.id, edits[field.id] ?? defaults[field.id] ?? field.value,
  ]))

  async function calculate(event) {
    event.preventDefault()
    setLoading(true)
    setResult(null)
    setError('')
    try {
      const payload = Object.fromEntries(formula.fields.map(({ id, type }) => [
        id, type === 'number' && values[id] !== '' ? Number(values[id]) : values[id],
      ]))
      setResult(await apiPost(formula.path, payload))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(16rem,2fr)_minmax(0,3fr)]">
      <form onSubmit={calculate} className="panel">
        <h2 className="border-b border-slate-200 px-5 py-4 text-lg font-semibold">Inputs</h2>
        <div className="grid gap-4 p-5">
          {formula.fields.map((field) => (
            <label className={field.type === 'checkbox' ? 'flex items-center gap-2 text-sm font-medium text-slate-700' : 'grid gap-1.5 text-sm font-medium text-slate-700'} key={field.id}>
              {field.type !== 'checkbox' && field.label}
              <input
                className={field.type === 'checkbox' ? 'size-4 accent-cobalt' : 'field'}
                type={field.type}
                step={field.type === 'number' ? field.step ?? 'any' : undefined}
                checked={field.type === 'checkbox' ? Boolean(values[field.id]) : undefined}
                value={field.type === 'checkbox' ? undefined : values[field.id]}
                onChange={(event) => {
                  const value = field.type === 'checkbox' ? event.target.checked : event.target.value
                  setEdits((current) => ({ ...current, [field.id]: value }))
                }}
              />
              {field.type === 'checkbox' && field.label}
            </label>
          ))}
          <button type="submit" disabled={loading || !dealId} className="mt-1 h-10 rounded-md bg-cobalt px-4 text-sm font-semibold text-white transition-colors hover:bg-cobalt-hover disabled:cursor-not-allowed disabled:bg-slate-400">
            {loading ? 'Calculating…' : 'Calculate'}
          </button>
          {!dealId && <p className="text-xs text-slate-600">Select a deal to run the calculation.</p>}
        </div>
      </form>
      <section className="panel" aria-labelledby="result-heading">
        <h2 id="result-heading" className="border-b border-slate-200 px-5 py-4 text-lg font-semibold">Results</h2>
        <div className="p-5" aria-live="polite" aria-busy={loading}>
          {error
            ? <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>
            : <FormulaResult data={result} loading={loading} />}
        </div>
      </section>
    </div>
  )
}

export default function CalculatorPage({ title, formulas }) {
  const context = useOutletContext()
  const [activeId, setActiveId] = useState(formulas[0].id)
  const formula = formulas.find(({ id }) => id === activeId) ?? formulas[0]

  useEffect(() => {
    document.title = `Bond Trader | ${title}`
  }, [title])

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <DealSelectors context={context} />
      <div role="group" aria-label={`${title} formulas`} className="flex gap-1 overflow-x-auto border-b border-slate-300">
        {formulas.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={id === formula.id} onClick={() => setActiveId(id)} className="shrink-0 border-b-2 border-transparent px-3 py-3 text-sm font-semibold text-slate-600 hover:text-cobalt focus-visible:outline-offset-[-3px] aria-pressed:border-cobalt aria-pressed:text-cobalt sm:px-4">
            {label}
          </button>
        ))}
      </div>
      <FormulaCalculator key={JSON.stringify([formula.id, context.dealId, context.groupNumber, context.trancheName])} formula={formula} context={context} />
    </div>
  )
}
