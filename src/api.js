export const API_BASE_URL = 'http://20.41.220.186/REMIC/api/api'

function normalizeLogicalPath(logicalPath) {
  let path = logicalPath.startsWith('/') ? logicalPath : `/${logicalPath}`
  if (path.startsWith('/prepayment')) path = `/api${path}`
  if (path.startsWith('/waterfall/formulas')) path = `/api${path}`
  if (path.startsWith('/cashflow/formulas')) path = `/api${path}`
  return path
}

export function apiUrlCandidates(logicalPath) {
  const path = normalizeLogicalPath(logicalPath)
  const suffix = path.startsWith('/api') ? path.slice('/api'.length) : path
  return [`${API_BASE_URL}${suffix}`]
}

export async function apiGet(logicalPath, query = {}) {
  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      params.set(key, value)
    }
  })
  const suffix = params.toString() ? `?${params}` : ''
  const response = await fetch(`${apiUrlCandidates(logicalPath)[0]}${suffix}`, {
    headers: { accept: 'application/json' },
  })
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.detail || data?.message || `HTTP ${response.status}`)
  return data
}

export async function apiPost(logicalPath, payload) {
  const response = await fetch(apiUrlCandidates(logicalPath)[0], {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.detail || data?.message || `HTTP ${response.status}`)
  return data
}

export async function loadDealContext(dealId) {
  const [groups, allTranches, balanceSummary] = await Promise.all([
    apiGet(`/api/deal/${encodeURIComponent(dealId)}/groups`),
    apiGet(`/api/db/deals/${encodeURIComponent(dealId)}/tranches`).catch(() => []),
    apiGet(`/api/db/deals/${encodeURIComponent(dealId)}/balances-schedules/summary`).catch(() => ({ classes: [], groups: [], schedules: [] })),
  ])
  return {
    groups: Array.isArray(groups) ? groups : [],
    allTranches: Array.isArray(allTranches) ? allTranches : [],
    balanceSummary,
  }
}

export async function loadGroupContext(dealId, groupNumber) {
  const [tranches, pools, scheduleData] = await Promise.all([
    apiGet(`/api/deal/${encodeURIComponent(dealId)}/group/${encodeURIComponent(groupNumber)}/tranches`).catch(() => []),
    apiGet(`/api/deal/${encodeURIComponent(dealId)}/group/${encodeURIComponent(groupNumber)}/pools`).catch(() => []),
    apiPost('/api/cashflow/run', { deal: dealId, group: groupNumber, psa: 100, mode: 'pricing', months: 1 }).catch(() => null),
  ])
  return {
    tranches: Array.isArray(tranches) ? tranches : [],
    pools: Array.isArray(pools) ? pools : [],
    schedule: Array.isArray(scheduleData?.schedule) ? scheduleData.schedule : [],
  }
}

export async function loadBalances(dealId, className) {
  if (!dealId || !className) return []
  const rows = await apiGet(`/api/db/deals/${encodeURIComponent(dealId)}/balances-schedules`, { class_name: className }).catch(() => [])
  return Array.isArray(rows) ? rows : []
}
