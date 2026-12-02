import { useEffect, useState } from 'react'
import { apiGet, loadDealContext, loadGroupContext } from '../api.js'

export default function useDealContext() {
  const [deals, setDeals] = useState([])
  const [dealId, setDealId] = useState('')
  const [groups, setGroups] = useState([])
  const [groupNumber, setGroupNumber] = useState('')
  const [tranches, setTranches] = useState([])
  const [trancheName, setTrancheName] = useState('')
  const [pools, setPools] = useState([])
  const [loadingDeals, setLoadingDeals] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    apiGet('/api/deals').then((data) => {
      if (cancelled) return
      const list = Array.isArray(data) ? data : data?.deals ?? []
      const preferred = list.find((deal) => deal.deal_id === '5502OC') ?? list[0]
      setDeals(list)
      setDealId(String(preferred?.deal_id ?? preferred?.id ?? ''))
    }).catch(() => {
      if (!cancelled) setError('Could not load deals from the REMIC API.')
    }).finally(() => {
      if (!cancelled) setLoadingDeals(false)
    })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!dealId) return
    let cancelled = false
    loadDealContext(dealId).then(({ groups }) => {
      if (cancelled) return
      setGroups(groups)
      setGroupNumber(String(groups[0]?.group_number ?? ''))
    }).catch(() => {
      if (!cancelled) setError('Could not load groups for this deal.')
    })
    return () => { cancelled = true }
  }, [dealId])

  useEffect(() => {
    if (!dealId || !groupNumber) return
    let cancelled = false
    loadGroupContext(dealId, groupNumber).then(({ tranches, pools }) => {
      if (cancelled) return
      setTranches(tranches)
      setPools(pools)
      setTrancheName(String(tranches[0]?.tranche_name ?? ''))
    }).catch(() => {
      if (!cancelled) setError('Could not load the selected group.')
    })
    return () => { cancelled = true }
  }, [dealId, groupNumber])

  function selectGroup(value) {
    setError('')
    setGroupNumber(value)
    setTranches([])
    setTrancheName('')
    setPools([])
  }

  function selectDeal(value) {
    setDealId(value)
    setGroups([])
    selectGroup('')
  }

  return {
    deals, dealId, groups, groupNumber, tranches, trancheName, pools, loadingDeals, error,
    selectDeal, selectGroup, selectTranche: setTrancheName,
  }
}
