import { createRoot } from 'react-dom/client'
import { App } from './App'
import './playground.css'

const container = document.getElementById('root')
if (!container) throw new Error('index.html is missing #root')

// No StrictMode on purpose: several examples count renders in the console,
// and StrictMode's dev double render would double every number.
createRoot(container).render(<App />)
