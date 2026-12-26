import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { applyTheme, getStoredTheme, watchSystemTheme } from './services/theme/theme'
import Root from './app/Root'

applyTheme(getStoredTheme())
watchSystemTheme()


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
