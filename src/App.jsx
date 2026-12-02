import { useEffect, useMemo, useState } from 'react'
import { apiGet, apiPost, loadDealContext, loadGroupContext } from './api.js'

const FORMULAS = {
  cashflow: [
    { id: 'monthly-interest-universal', label: 'Monthly Interest', path: '/api/cashflow/formulas/monthly-interest-universal', fields: [{ id: 'balance_prior', label: 'Balance Prior', type: 'number', value: 1000000 }, { id: 'coupon_pct', label: 'Coupon %', type: 'number', value: 5.5 }] },
    { id: 'floating-rate-coupon-reset', label: 'Floater Reset', path: '/api/cashflow/formulas/floating-rate-coupon-reset', fields: [{ id: 'sofr_pct', label: 'SOFR %', type: 'number', value: 4.5, step: '0.001' }, { id: 'spread_pct', label: 'Spread %', type: 'number', value: 0.45, step: '0.001' }, { id: 'floor_pct', label: 'Floor %', type: 'number', value: 0 }, { id: 'cap_pct', label: 'Cap %', type: 'number', value: 10 }] },
    { id: 'accrued-interest', label: 'Accrued Interest', path: '/api/cashflow/formulas/accrued-interest', fields: [{ id: 'coupon', label: 'Coupon', type: 'number', value: 5.5, step: '0.001' }, { id: 'days', label: 'Days (d)', type: 'number', value: 15 }] },
  ],
  prepayment: [
    { id: 'cpr-to-smm', label: 'CPR → SMM', path: '/api/prepayment/formulas/cpr-to-smm', fields: [{ id: 'cpr', label: 'CPR (fraction)', type: 'number', value: 0.06, step: '0.001' }, { id: 'as_percent', label: 'CPR is percent points?', type: 'checkbox', value: false }] },
    { id: 'scheduled-principal-collateral', label: 'Scheduled Principal', path: '/api/prepayment/formulas/scheduled-principal-collateral', fields: [{ id: 'balance', label: 'Balance (t−1)', type: 'number', value: 1000000 }, { id: 'wac_pct', label: 'WAC %', type: 'number', value: 6 }, { id: 'remaining_term_months', label: 'Remaining term n', type: 'number', value: 360 }] },
    { id: 'asset-principal-with-smm', label: 'Asset Principal', path: '/api/prepayment/formulas/asset-principal-with-smm', fields: [{ id: 'beginning_balance', label: 'Beginning Balance', type: 'number', value: 1000000 }, { id: 'scheduled_principal', label: 'Scheduled Principal', type: 'number', value: 1000 }, { id: 'smm', label: 'SMM (fraction)', type: 'number', value: 0.005, step: '0.0001' }] },
  ],
  waterfall: [
    { id: 'pass-through-strip', label: 'Pass-Through Strip', path: '/api/waterfall/formulas/pass-through-strip', fields: [{ id: 'asset_principal', label: 'Asset principal', type: 'number', value: 1000000 }, { id: 'share_pct', label: 'Share %', type: 'number', value: 40 }] },
    { id: 'sequential-block', label: 'Sequential Block', path: '/api/waterfall/formulas/sequential-block', fields: [{ id: 'asset_principal', label: 'Asset principal', type: 'number', value: 1000000 }, { id: 'block_share_pct', label: 'Block share %', type: 'number', value: 100 }] },
    { id: 'balance-factor', label: 'Balance Factor', path: '/api/waterfall/formulas/balance-factor', fields: [{ id: 'original_balance', label: 'Original balance', type: 'number', value: 1000000 }, { id: 'factor', label: 'Factor', type: 'number', value: 0.95, step: '0.0001' }] },
  ],
}

const PAGE_META = {
  cashflow: { eyebrow: 'Cashflow', title: 'Cashflow formulas', badge: 'Cashflow' },
  prepayment: { eyebrow: 'Prepayment', title: 'Prepayment formulas', badge: 'Prepayment' },
  waterfall: { eyebrow: 'Waterfall', title: 'Waterfall formulas', badge: 'Waterfall' },
}

function humanLabel(key) {
  return String(key || '').replaceAll('_', ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\b\w/g, (c) => c.toUpperCase())
}

function formatValue(value) {
  if (value == null || value === '') return '—'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value === 'number') return Number.isFinite(value) ? value.toLocaleString('en-US', { maximumFractionDigits: 8 }) : '—'
  return String(value)
}

function Result({ data }) {
  if (data == null) return <p className="empty-note">No result yet.</p>
  if (typeof data !== 'object') return <div className="result-callout"><strong>{formatValue(data)}</strong></div>

  const rows = []
  const tables = []
  const skip = new Set(['formula', 'inputs', 'deal', 'formulas', 'cpr_to_smm'])

  Object.entries(data).forEach(([key, value]) => {
    if (skip.has(key) || value == null || value === '') return
    if (Array.isArray(value)) {
      if (!value.length) return
      if (typeof value[0] !== 'object') {
        rows.push(<div className="pool-row" key={key}><span>{humanLabel(key)}</span><strong>{value.map(formatValue).join(', ')}</strong></div>)
        return
      }
      const columns = Object.keys(value[0])
      tables.push(
        <div className="mini-table" key={key}>
          <p className="section-label">{humanLabel(key)}</p>
          <div className="table-wrap">
            <table>
              <thead><tr>{columns.map((column) => <th key={column}>{humanLabel(column)}</th>)}</tr></thead>
              <tbody>{value.slice(0, 60).map((row, index) => <tr key={String(row[columns[0]]) || index}>{columns.map((column) => <td key={column}>{formatValue(row[column])}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </div>,
      )
      return
    }
    if (typeof value === 'object') {
      const entries = Object.entries(value).filter(([, item]) => item == null || typeof item !== 'object')
      entries.forEach(([subKey, item]) => rows.push(<div className="pool-row" key={`${key}-${subKey}`}><span>{humanLabel(key)} · {subKey}</span><strong>{formatValue(item)}</strong></div>))
      return
    }
    rows.push(<div className="pool-row" key={key}><span>{humanLabel(key)}</span><strong>{formatValue(value)}</strong></div>)
  })

  return <>{data?.formula?.purpose && <p className="result-purpose">{data.formula.purpose}</p>}{rows.length > 0 && <div className="readable-results">{rows}</div>}{tables}</>
}

export default function App() {
  const [page, setPage] = useState('cashflow')
  const [deals, setDeals] = useState([])
  const [dealId, setDealId] = useState('')
  const [groups, setGroups] = useState([])
  const [groupNumber, setGroupNumber] = useState('')
  const [tranches, setTranches] = useState([])
  const [trancheName, setTrancheName] = useState('')
  const [pools, setPools] = useState([])
  const [activeFormulaId, setActiveFormulaId] = useState(FORMULAS.cashflow[0].id)
  const [values, setValues] = useState({})
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState('')

  const formulas = FORMULAS[page]
  const activeFormula = useMemo(() => formulas.find((item) => item.id === activeFormulaId) || formulas[0], [formulas, activeFormulaId])
  const meta = PAGE_META[page]

  useEffect(() => {
    let cancelled = false
    apiGet('/api/deals').then((data) => {
      const list = Array.isArray(data) ? data : data?.deals || []
      if (cancelled) return
      setDeals(list)
      const preferred = list.some((item) => item.deal_id === '5502OC') ? '5502OC' : list[0]?.deal_id || ''
      setDealId(preferred)
    }).catch((error) => showToast(error.message))
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    setActiveFormulaId(FORMULAS[page][0].id)
    setResult(null)
  }, [page])

  useEffect(() => {
    if (!dealId) return
    let cancelled = false
    setGroups([]); setGroupNumber(''); setTranches([]); setTrancheName('')
    loadDealContext(dealId).then((context) => {
      if (cancelled) return
      setGroups(context.groups)
      const firstGroup = context.groups[0]?.group_number || ''
      setGroupNumber(String(firstGroup))
    }).catch((error) => showToast(error.message))
    return () => { cancelled = true }
  }, [dealId])

  useEffect(() => {
    if (!dealId || !groupNumber) return
    let cancelled = false
    loadGroupContext(dealId, groupNumber).then((context) => {
      if (cancelled) return
      setTranches(context.tranches)
      setPools(context.pools)
      setTrancheName(String(context.tranches[0]?.tranche_name || ''))
    }).catch((error) => showToast(error.message))
    return () => { cancelled = true }
  }, [dealId, groupNumber])

  useEffect(() => {
    const selectedTranche = tranches.find((item) => String(item.tranche_name) === trancheName)
    const pool = pools[0]
    const next = {}
    activeFormula.fields.forEach((field) => {
      let value = field.value
      if (field.id === 'balance_prior' || field.id === 'balance' || field.id === 'beginning_balance') value = Number(pool?.balance) || Number(selectedTranche?.balance) || field.value
      if (field.id === 'coupon_pct' || field.id === 'coupon') value = Number(selectedTranche?.coupon_pct) || Number(selectedTranche?.fixed_int_rate_pct) || field.value
      if (field.id === 'wac_pct') value = Number(pool?.wac_pct) || Number(pool?.net_rate_pct) || field.value
      if (field.id === 'remaining_term_months') value = Number(pool?.remaining_term) || field.value
      if (field.id === 'as_percent') value = false
      next[field.id] = value
    })
    setValues(next)
  }, [activeFormula, tranches, trancheName, pools])

  function showToast(message) {
    setToast(message)
    window.clearTimeout(showToast.timer)
    showToast.timer = window.setTimeout(() => setToast(''), 2200)
  }

  async function calculate() {
    setLoading(true)
    setResult(null)
    try {
      const payload = { ...values }
      Object.keys(payload).forEach((key) => {
        if (typeof payload[key] === 'string' && payload[key].trim() !== '' && !Number.isNaN(Number(payload[key]))) payload[key] = Number(payload[key])
      })
      const data = await apiPost(activeFormula.path, payload)
      setResult(data)
      showToast(`${activeFormula.label} calculated`)
    } catch (error) {
      setResult({ error: error.message })
      showToast(error.message)
    } finally {
      setLoading(false)
    }
  }

  function updateValue(id, value) {
    setValues((current) => ({ ...current, [id]: value }))
  }

  function navIcon(item) {
    if (item === 'cashflow') return '◇'
    if (item === 'waterfall') return '▣'
    return '↗'
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">BT</div><div><strong>Bond Trader</strong><span>Desk formulas</span></div></div>
        <nav>
          {['cashflow', 'waterfall', 'prepayment'].map((item) => (
            <button type="button" className={`nav-item ${page === item ? 'active' : ''}`} key={item} onClick={() => setPage(item)}>
              <span className="nav-icon">{navIcon(item)}</span>
              {item[0].toUpperCase() + item.slice(1)}
            </button>
          ))}
        </nav>
      </aside>

      <main className="main">
        <header className="topbar"><div><p className="eyebrow">{meta.eyebrow}</p><h1>{meta.title}</h1></div></header>
        <div className="content">
          <section className="workspace">
            <section className="control-card">
              <div className="card-heading"><div><p className="section-label">Deal context</p><h2>Choose a deal to auto-fill</h2></div><span className="badge">{meta.badge}</span></div>
              <div className="form-grid form-grid-3">
                <label><span>Deal</span><select value={dealId} onChange={(event) => setDealId(event.target.value)}><option value="">Loading deals…</option>{deals.map((deal) => <option value={deal.deal_id || deal.id} key={deal.deal_id || deal.id}>{deal.deal_id || deal.id}{deal.series_name ? ` — ${deal.series_name}` : ''}</option>)}</select></label>
                <label><span>Group</span><select value={groupNumber} onChange={(event) => setGroupNumber(event.target.value)}>{groups.length ? groups.map((group) => <option value={String(group.group_number)} key={group.group_number}>Group {group.group_number}</option>) : <option value="">—</option>}</select></label>
                <label><span>Class</span><select value={trancheName} onChange={(event) => setTrancheName(event.target.value)}>{tranches.length ? tranches.map((tranche) => <option value={tranche.tranche_name} key={tranche.tranche_name}>{tranche.tranche_name}</option>) : <option value="">—</option>}</select></label>
              </div>
            </section>

            <section className="control-card formula-card">
              <div className="card-heading"><div><p className="section-label">Calculators</p></div></div>
              <div className="tabs" role="tablist">
                {formulas.map((formula) => <button type="button" className={`tab ${formula.id === activeFormula.id ? 'active' : ''}`} key={formula.id} onClick={() => { setActiveFormulaId(formula.id); setResult(null) }}>{formula.label}</button>)}
              </div>
              <div className="formula-panel">
                <div className="form-grid form-grid-3">
                  {activeFormula.fields.map((field) => <label key={field.id} className={field.type === 'checkbox' ? 'checkbox-label' : ''}><span>{field.label}</span><input type={field.type} step={field.step} checked={field.type === 'checkbox' ? Boolean(values[field.id]) : undefined} value={field.type === 'checkbox' ? undefined : values[field.id] ?? field.value} onChange={(event) => updateValue(field.id, field.type === 'checkbox' ? event.target.checked : event.target.value)} /></label>)}
                </div>
                <div className="form-actions"><button className="primary-button" type="button" onClick={calculate} disabled={loading || !dealId}>{loading ? 'Running…' : '▶ Calculate'}</button></div>
              </div>
              <div className="readable-box"><Result data={result} /></div>
            </section>
          </section>
        </div>
      </main>
      <output className={`toast ${toast ? 'show' : ''}`}>{toast}</output>
    </div>
  )
}
