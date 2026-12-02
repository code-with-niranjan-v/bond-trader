export const FORMULAS = {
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
