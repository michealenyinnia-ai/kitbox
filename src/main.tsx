import { createRoot } from 'react-dom/client';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import App from './App.tsx';
import './index.css';

// Register the service worker after initial load with updateViaCache: 'none' so iOS Safari
// never gets stuck on an immutably cached sw.js and restricted WebViews never crash on boot.
if (import.meta.env.PROD && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    try {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .catch(() => {
          // Ignore registration failures in private browsing or restricted iOS WebViews
        });
    } catch {
      // Ignore synchronous SecurityError in restricted browsing contexts
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);
