import CalculatorPage from '../components/CalculatorPage.jsx'
import { FORMULAS } from '../data/formulas.js'

export default function PrepaymentPage() {
  return <CalculatorPage title="Prepayment" formulas={FORMULAS.prepayment} />
}
