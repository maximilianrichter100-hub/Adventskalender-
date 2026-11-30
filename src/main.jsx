import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Immer die neueste Version laden (iPhone/Homescreen hält sonst alte Stände im Cache)
if (import.meta.env.PROD) {
  fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' })
    .then((r) => r.json())
    .then(({ id }) => {
      if (id && id !== __BUILD_ID__ && !sessionStorage.getItem('reloaded-' + id)) {
        sessionStorage.setItem('reloaded-' + id, '1')
        window.location.reload()
      }
    })
    .catch(() => {})
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
