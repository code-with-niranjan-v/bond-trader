import CalculatorPage from '../components/CalculatorPage.jsx'
import { FORMULAS } from '../data/formulas.js'

export default function WaterfallPage() {
  return <CalculatorPage title="Waterfall" formulas={FORMULAS.waterfall} />
}
