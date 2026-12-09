import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './bw/bw.css'
import { MotionConfig } from 'framer-motion'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Framer Motion follows the visitor's reduced-motion setting */}
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
)
