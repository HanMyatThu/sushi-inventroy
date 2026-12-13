import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import { applyTheme, savedTheme } from './lib/theme.js';

// Before the first paint, so a dark-mode user never sees a white flash.
applyTheme(savedTheme());

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
