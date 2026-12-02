import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout.jsx'
import CashflowPage from './pages/CashflowPage.jsx'
import PrepaymentPage from './pages/PrepaymentPage.jsx'
import WaterfallPage from './pages/WaterfallPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate replace to="/cashflow" />} />
        <Route path="cashflow" element={<CashflowPage />} />
        <Route path="prepayment" element={<PrepaymentPage />} />
        <Route path="waterfall" element={<WaterfallPage />} />
        <Route path="*" element={<Navigate replace to="/cashflow" />} />
      </Route>
    </Routes>
  )
}
