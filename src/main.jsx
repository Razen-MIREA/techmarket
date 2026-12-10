import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/onest'
import '@fontsource-variable/manrope'
import App from './App'
import './style.css'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Не найден корневой элемент #root')

createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
