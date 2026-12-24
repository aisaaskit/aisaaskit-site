import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './style.css'
import { App } from './App.js'

const container = document.getElementById('root')!
if (container.hasChildNodes() && container.innerHTML.trim() !== '<!--ssr-outlet-->') {
  hydrateRoot(container, <App />)
} else {
  createRoot(container).render(<App />)
}
