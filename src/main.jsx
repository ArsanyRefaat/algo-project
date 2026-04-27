import React from 'react';
import { createRoot } from 'react-dom/client';
import { MASAR_AUDIO } from './audio.js';
import { ErrorBoundary } from './ErrorBoundary.jsx';
import App from './App.jsx';
import 'leaflet/dist/leaflet.css';
import './index.css';

window.MASAR_AUDIO = MASAR_AUDIO;

const el = document.getElementById('root');
if (!el) {
  document.body.textContent = 'Missing #root';
} else {
  createRoot(el).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}