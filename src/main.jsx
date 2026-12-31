import '@fontsource-variable/inter-tight'
import { createRoot } from 'react-dom/client'
import './design-system/tokens.css'
import './styles/legacy.css'
import './styles/home.css'
import App from './App.jsx'

// No StrictMode on purpose: the legacy script must run exactly once.
createRoot(document.getElementById('root')).render(<App />)
