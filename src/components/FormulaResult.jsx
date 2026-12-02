const numbers = new Intl.NumberFormat('en-US', { maximumFractionDigits: 8 })
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 4 })
const highlights = {
  monthly_interest: ['Monthly interest', currency],
  smm: ['Single monthly mortality', percent],
  allocated_principal: ['Allocated principal', currency],
}
const metadata = new Set(['formula', 'inputs', 'deal', 'formulas', 'cpr_to_smm'])

function label(key) {
  return key.replaceAll('_', ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (first) => first.toUpperCase())
}

function format(value) {
  if (value == null || value === '') return '—'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value === 'number') return numbers.format(value)
  return String(value)
}

function ResultTable({ name, rows }) {
  const columns = Object.keys(rows[0])
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">{label(name)}</h3>
      <div className="overflow-x-auto rounded-md border border-slate-200">
        <table className="w-full text-left text-sm tabular-nums">
          <thead className="bg-slate-100 text-slate-700">
            <tr>{columns.map((column) => <th scope="col" className="whitespace-nowrap px-3 py-2 font-medium" key={column}>{label(column)}</th>)}</tr>
          </thead>
          <tbody>
            {rows.slice(0, 60).map((row, index) => (
              <tr className="border-t border-slate-200" key={index}>
                {columns.map((column) => <td className="whitespace-nowrap px-3 py-2" key={column}>{format(row[column])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function FormulaResult({ data, loading }) {
  if (loading || data == null) {
    return <p className="rounded-md border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-sm text-slate-600">{loading ? 'Waiting for the calculation…' : 'Run a calculation to see the result.'}</p>
  }
  if (typeof data !== 'object') return <p className="rounded-md bg-blue-50 p-4 text-lg font-semibold text-cobalt">{format(data)}</p>

  const primaryKey = Object.keys(highlights).find((key) => typeof data[key] === 'number')
  const primary = highlights[primaryKey]
  const details = []
  const tables = []

  for (const [key, value] of Object.entries(data)) {
    if (metadata.has(key) || key === primaryKey || value == null || value === '') continue
    if (Array.isArray(value)) {
      if (value.length && value.every((row) => row && typeof row === 'object' && !Array.isArray(row))) {
        tables.push(<ResultTable key={key} name={key} rows={value} />)
      } else if (value.length) {
        details.push([label(key), value.map(format).join(', ')])
      }
    } else if (typeof value === 'object') {
      for (const [subKey, item] of Object.entries(value)) {
        if (item == null || typeof item !== 'object') details.push([`${label(key)} · ${label(subKey)}`, format(item)])
      }
    } else {
      details.push([label(key), format(value)])
    }
  }

  const asset = data.asset_principal
  const allocated = data.allocated_principal
  const showAllocation = Number.isFinite(asset) && Number.isFinite(allocated) && asset > 0 && allocated >= 0 && allocated <= asset

  return (
    <div className="space-y-5">
      {primary && (
        <div className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3">
          <p className="text-sm font-medium text-slate-700">{primary[0]}</p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-cobalt tabular-nums">{primary[1].format(data[primaryKey])}</p>
        </div>
      )}
      {data.formula?.purpose && <p className="text-sm text-slate-600">{data.formula.purpose}</p>}
      {showAllocation && (
        <div>
          <h3 className="mb-2 text-sm font-semibold">Principal allocation</h3>
          <div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full bg-cobalt" style={{ width: `${(allocated / asset) * 100}%` }} />
          </div>
          <div className="mt-2 flex flex-wrap justify-between gap-2 text-sm tabular-nums text-slate-700">
            <span>{percent.format(allocated / asset)} allocated</span>
            <span>{currency.format(asset - allocated)} remaining</span>
          </div>
        </div>
      )}
      {details.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold">Calculation breakdown</h3>
          <dl className="divide-y divide-slate-200 rounded-md border border-slate-200">
            {details.map(([name, value]) => (
              <div className="flex items-baseline justify-between gap-3 px-3 py-2 text-sm" key={name}>
                <dt className="text-slate-600">{name}</dt>
                <dd className="min-w-0 text-right font-medium break-words tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {tables}
    </div>
  )
}
