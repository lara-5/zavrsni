import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Interceptor za sve network pozive
const originalFetch = window.fetch;
window.fetch = async (...args) => {
  const res = await originalFetch(...args);

  try {
    if (typeof args[0] === 'string' && args[0].includes('/rest/v1/rpc/')) {
      const contentLength = res.headers.get('content-length');
      res._contentLength = contentLength ? parseInt(contentLength, 10) : 0;
    }
  } catch (err) {
    console.warn("Greška pri dohvaćanju veličine odgovora:", err);
  }

  return res;
};


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
