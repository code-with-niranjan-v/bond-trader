import { Link, NavLink, Outlet } from 'react-router-dom'
import useDealContext from '../hooks/useDealContext.js'

const pages = [
  { path: '/cashflow', title: 'Cashflow', icon: 'M4 19V5m0 14h16M8 15v-3m4 3V9m4 6V6' },
  { path: '/prepayment', title: 'Prepayment', icon: 'm5 19 14-14M9 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm10 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z' },
  { path: '/waterfall', title: 'Waterfall', icon: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5' },
]

export default function AppLayout() {
  const context = useDealContext()

  return (
    <div className="min-h-screen md:grid md:grid-cols-[14rem_minmax(0,1fr)]">
      <aside className="bg-navigation px-4 py-5 text-white md:sticky md:top-0 md:h-screen md:px-4 md:py-7">
        <Link to="/cashflow" className="flex items-center gap-3 rounded-md px-2">
          <span aria-hidden="true" className="flex size-9 items-end justify-center gap-0.5 rounded-lg bg-blue-400/15 p-2">
            <span className="h-2 w-1 rounded-sm bg-blue-300" />
            <span className="h-3 w-1 rounded-sm bg-blue-200" />
            <span className="h-4 w-1 rounded-sm bg-white" />
          </span>
          <span>
            <strong className="block text-base font-semibold tracking-tight">Bond Trader</strong>
            <span className="block text-xs text-slate-300">REMIC analytics</span>
          </span>
        </Link>
        <nav aria-label="Main navigation" className="mt-5 flex flex-wrap gap-1 md:mt-9 md:flex-col">
          {pages.map(({ path, title, icon }) => (
            <NavLink key={path} to={path} className={({ isActive }) =>
              `flex items-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-blue-500/25 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`
            }>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icon} /></svg>
              {title}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="min-w-0">
        <header className="border-b border-slate-200 bg-white px-5 py-4 text-sm font-medium text-slate-600 sm:px-8">
          REMIC Analytics
        </header>
        <div className="mx-auto max-w-360 px-5 py-7 sm:px-8 sm:py-9">
          <Outlet context={context} />
        </div>
      </main>
    </div>
  )
}
