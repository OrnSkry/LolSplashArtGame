import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './App.jsx'
import { LocaleProvider } from './i18n/LocaleContext.jsx'
import { PseudoProvider } from './context/PseudoContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LocaleProvider>
      <PseudoProvider>
        <App />
      </PseudoProvider>
    </LocaleProvider>
  </StrictMode>,
)
