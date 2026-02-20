/**
 * Application Entry Point
 *
 * This is the root file that bootstraps the React application.
 * It mounts the App component into the DOM element with id="root" (in index.html).
 * StrictMode is enabled to highlight potential problems during development.
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'   // Global CSS styles (Tailwind CSS base styles)
import App from './App.jsx'  // Root application component with routing

// Render the React application into the DOM
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
