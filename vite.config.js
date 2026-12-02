import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const calculatorRoutes = new Set(['/cashflow', '/prepayment', '/waterfall'])

function calculatorRouteFallback() {
  function install(server) {
    server.middlewares.use((request, _response, next) => {
      const [pathname, query] = request.url.split('?')
      if (calculatorRoutes.has(pathname.replace(/\/$/, ''))) {
        // Resolve React routes before Vite's extensionless lookup of legacy HTML pages.
        request.url = query === undefined ? '/index.html' : `/index.html?${query}`
      }
      next()
    })
  }

  return {
    name: 'calculator-route-fallback',
    configureServer: install,
    configurePreviewServer: install,
  }
}

export default defineConfig({
  plugins: [calculatorRouteFallback(), react(), tailwindcss()],
})
