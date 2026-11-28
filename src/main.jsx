import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles/global.css';

/**
 * Application entry point.
 *
 * `BrowserRouter` powers the two real routes of the capstone app:
 *   /               -> Little Lemon home page
 *   /reservations   -> table booking form
 */
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
