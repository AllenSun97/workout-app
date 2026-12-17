import { createRoot } from 'react-dom/client'
import './index.css'
import App from './ui/App.jsx'
import { loadCache, connect } from './core/storage.js'
import { loadAssets } from './core/assets.js'
import { startSync } from './core/sync.js'
import { initSample } from './core/coach.js'
import { initNav } from './core/nav.js'

loadCache()
initNav()
loadAssets()
createRoot(document.getElementById('root')).render(<App />)
connect()
startSync()
initSample()
