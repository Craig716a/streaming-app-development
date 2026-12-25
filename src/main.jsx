import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { queryClientInstance } from '@/lib/query-client'

const prerendered = typeof window !== 'undefined' ? window.__PRERENDER_STATE__ : null
if (prerendered?.queries) {
  for (const entry of prerendered.queries) {
    queryClientInstance.setQueryData(entry.key, entry.data, entry.stale ? { updatedAt: 0 } : undefined)
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)
