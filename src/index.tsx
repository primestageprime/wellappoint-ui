import { render } from '@solidjs/web';
// Before the app's own CSS, so the app's rules win until a theme is picked.
import '@primestageprime/solid-ui-components/index.css';
import App from './App';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import './index.css';
import { showsMarketing, toAppAddress } from './utils/appAddress';
import { MarketingPage } from './marketing/MarketingPage';
import { rememberReferrer } from './services/accountService';
import { restoreTheme } from './lib/theme';

const root = document.getElementById('root');

if (import.meta.env.DEV && !(root instanceof HTMLElement)) {
  throw new Error(
    'Root element not found. Did you forget to add it to your index.html? Or maybe the id attribute got misspelled?',
  );
}

const marketing = showsMarketing(window.location.pathname, window.location.search, Object.keys(localStorage));

// A referral link's ?ref= must survive the sign-in redirects that follow.
rememberReferrer(window.location.search);

if (!marketing) restoreTheme();

// Before anything in the app reads the address: old links arrive without /app.
if (!marketing) {
  window.history.replaceState(
    window.history.state,
    '',
    toAppAddress(window.location.pathname) + window.location.search + window.location.hash,
  );
}

render(
  () => (
    <AppErrorBoundary>
      {marketing ? <MarketingPage /> : <App />}
    </AppErrorBoundary>
  ),
  root!,
);
