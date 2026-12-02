import React from 'react'
import { createRoot } from 'react-dom/client'
import { CONFIG } from './config'
import App from './App.jsx'
import './styles.css'

// Палитра из config.js попадает в CSS-переменные.
const r = document.documentElement.style
const P = CONFIG.palette
r.setProperty('--paper', P.paper)
r.setProperty('--paper2', P.paper2)
r.setProperty('--ink', P.ink)
r.setProperty('--accent', P.accent)
r.setProperty('--stamp', P.stamp)

createRoot(document.getElementById('root')).render(<App />)
