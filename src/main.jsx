import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { LanguageProvider } from './hooks/useLanguage';
import { AuthProvider } from './features/authentication/AuthContext';

// Automatically recover when a new deployment replaces old Vite lazy-chunk filenames
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  const key = `eic_preload_reload:${window.location.pathname}`;
  if (!sessionStorage.getItem(key)) {
    sessionStorage.setItem(key, '1');
    window.location.reload();
  }
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  </StrictMode>
);
