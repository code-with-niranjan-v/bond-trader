import CalculatorPage from '../components/CalculatorPage.jsx'
import { FORMULAS } from '../data/formulas.js'

export default function CashflowPage() {
  return <CalculatorPage title="Cashflow" formulas={FORMULAS.cashflow} />
}
