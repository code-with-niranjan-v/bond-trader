function Selector({ label, value, onChange, options, emptyLabel }) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm font-medium text-slate-700">
      {label}
      <select className="field" disabled={!options.length} value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="" disabled>{emptyLabel}</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  )
}

export default function DealSelectors({ context }) {
  const { deals, dealId, groups, groupNumber, tranches, trancheName, loadingDeals, error } = context
  return (
    <section className="panel p-5" aria-labelledby="deal-context">
      <div className="grid gap-4 lg:grid-cols-[9rem_minmax(0,1fr)] lg:items-center">
        <div className="lg:border-r lg:border-slate-200 lg:pr-4">
          <h2 id="deal-context" className="text-sm font-medium text-slate-600">Deal context</h2>
          <p className="mt-1 text-xl font-semibold tracking-tight">{dealId || '—'}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Selector label="Deal" value={dealId} onChange={context.selectDeal} emptyLabel={loadingDeals ? 'Loading deals…' : 'No deal selected'} options={deals.map((deal) => ({
            value: deal.deal_id ?? deal.id,
            label: [deal.deal_id ?? deal.id, deal.series_name].filter(Boolean).join(' — '),
          }))} />
          <Selector label="Group" value={groupNumber} onChange={context.selectGroup} emptyLabel="No group selected" options={groups.map((group) => ({
            value: String(group.group_number),
            label: `Group ${group.group_number}`,
          }))} />
          <Selector label="Class" value={trancheName} onChange={context.selectTranche} emptyLabel="No class selected" options={tranches.map((tranche) => ({
            value: tranche.tranche_name,
            label: tranche.tranche_name,
          }))} />
        </div>
      </div>
      {error && <p role="status" className="mt-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">{error}</p>}
    </section>
  )
}
