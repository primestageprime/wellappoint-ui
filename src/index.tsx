import { render } from 'solid-js/web';
import App from './App';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import './index.css';
import { toAppAddress } from './utils/appAddress';

// Before anything reads the address: old links arrive without /app.
window.history.replaceState(
  window.history.state,
  '',
  toAppAddress(window.location.pathname) + window.location.search + window.location.hash,
);

const root = document.getElementById('root');

if (import.meta.env.DEV && !(root instanceof HTMLElement)) {
  throw new Error(
    'Root element not found. Did you forget to add it to your index.html? Or maybe the id attribute got misspelled?',
  );
}

render(
  () => (
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  ),
  root!,
);
