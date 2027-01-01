import { Show } from 'solid-js';
import { createRouter, useLocation, type RouteSectionProps } from '@solidjs/router';
import { type Component } from 'solid-js';
import { AuthProvider, useAuth } from './auth/AuthProvider';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { BookingProvider } from './stores/bookingStore';
import { ServicesProvider } from './stores/servicesStore';
import { CalendarProvider } from './stores/calendarStore';
import { AdminProvider } from './stores/adminStore';
import { APP_BASE } from './utils/appAddress';
import { AdminAccountGate, BookingAccountGate } from './components/AccountGate';
import { ProfileMenu } from './components/ProfileMenu';
import { Footer } from './components/visual/base/Footer';
import { LoginPage } from './pages/LoginPage';
import { BookingPage } from './pages/BookingPage';
import { ProviderBookingPage } from './pages/ProviderBookingPage';
import { CreateProviderPage } from './pages/CreateProviderPage';
import { ProvidersPage } from './pages/ProvidersPage';
import { AdminPage } from './pages/AdminPage';
import { OAuthSetupPage } from './pages/OAuthSetupPage';
import { ProviderReauthPage } from './pages/ProviderReauthPage';
import { ProviderSignupQRPage } from './pages/ProviderSignupQRPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { ManagePage } from './pages/ManagePage';
import { OAuthCallbackPage } from './pages/OAuthCallbackPage';
import { ProviderSettingsPage } from './pages/ProviderSettingsPage';
import { HeadshotSettingsPage } from './pages/HeadshotSettingsPage';
import { LandingPage } from './pages/LandingPage';
import { ProviderBookingForClientPage } from './pages/ProviderBookingForClientPage';
import { ClientLandingPage } from './pages/ClientLandingPage';
import { PrintQRPage } from './pages/PrintQRPage';
import { DemoIndexPage } from './pages/demo/DemoIndexPage';
import { ComponentsStatePage } from './pages/demo/ComponentsStatePage';
import { ProgressButtonDemoPage } from './pages/demo/ProgressButtonDemoPage';
import { LoginStatePage } from './pages/demo/LoginStatePage';
import { ChooseServiceStatePage } from './pages/demo/ChooseServiceStatePage';
import { ChooseDurationStatePage } from './pages/demo/ChooseDurationStatePage';
import { FindingSlotsStatePage } from './pages/demo/FindingSlotsStatePage';
import { ChooseSlotStatePage } from './pages/demo/ChooseSlotStatePage';
import { ConfirmStatePage } from './pages/demo/ConfirmStatePage';
import { ProcessingStatePage } from './pages/demo/ProcessingStatePage';
import { ReceiptStatePage } from './pages/demo/ReceiptStatePage';

function LoginWrapper() {
  const location = useLocation();
  return <LoginPage intendedUrl={location.pathname} />;
}

// Router root layout: wraps the matched route in a page-level error boundary so
// a render error in one page shows a recoverable fallback instead of tearing
// down the app shell. Keyed on pathname so navigating to another route remounts
// the boundary and clears the error.
function RouteErrorLayout(props: RouteSectionProps) {
  const location = useLocation();
  return (
    <>
      <ProfileMenu />
      <Show when={location.pathname} keyed>
        {(_pathname) => <AppErrorBoundary scope="this page">{props.children}</AppErrorBoundary>}
      </Show>
    </>
  );
}

// Wrapper component for provider-specific booking page
function ProviderBookingPageWrapper() {
  return (
    <BookingAccountGate>
      <ServicesProvider>
        <CalendarProvider>
          <ProviderBookingPage />
        </CalendarProvider>
      </ServicesProvider>
    </BookingAccountGate>
  );
}

// Wrapper for provider booking-for-client page with stores
function ProviderBookingForClientWrapper() {
  return (
    <AdminAccountGate>
      <ServicesProvider>
        <CalendarProvider>
          <ProviderBookingForClientPage />
        </CalendarProvider>
      </ServicesProvider>
    </AdminAccountGate>
  );
}

function ClientLandingWrapper() {
  return (
    <BookingAccountGate>
      <ClientLandingPage />
    </BookingAccountGate>
  );
}

// Wrapper component for admin page with data provider
function AdminPageWrapper() {
  return (
    <AdminAccountGate>
      <AdminProvider>
        <AdminPage />
      </AdminProvider>
    </AdminAccountGate>
  );
}

/** A page that needs a signed-in user; anyone else gets the login page at the same address. */
function signedIn(Page: Component) {
  return function SignedInPage() {
    const auth = useAuth();
    return (
      <Show when={auth.isAuthenticated()} fallback={<LoginWrapper />}>
        <Page />
      </Show>
    );
  };
}

const AppRouter = createRouter({
  base: APP_BASE,
  routes: [
    // Public pages - always accessible without authentication
    { path: '/privacy', component: PrivacyPolicyPage },
    { path: '/terms', component: TermsPage },
    { path: '/manage/:token', component: ManagePage },

    // Default route - redirect to user's provider page
    { path: '/', component: signedIn(LandingPage) },
    // Client-facing landing page
    { path: '/:username', component: signedIn(ClientLandingWrapper) },
    // Booking flow (moved from /:username)
    { path: '/:username/book', component: signedIn(ProviderBookingPageWrapper) },
    // Provider re-authentication
    { path: '/:username/authorize', component: signedIn(ProviderReauthPage) },
    // Provider signup QR code page
    { path: '/provider', component: signedIn(ProviderSignupQRPage) },

    // Admin routes
    { path: '/admin/create-provider', component: signedIn(CreateProviderPage) },
    { path: '/admin/providers', component: signedIn(ProvidersPage) },
    { path: '/admin/oauth-setup', component: signedIn(OAuthSetupPage) },
    { path: '/admin/oauth-callback', component: signedIn(OAuthCallbackPage) },
    { path: '/admin/:username/headshot', component: signedIn(HeadshotSettingsPage) },
    { path: '/admin/:username/settings', component: signedIn(ProviderSettingsPage) },
    { path: '/admin/:username/book', component: signedIn(ProviderBookingForClientWrapper) },
    { path: '/admin/:username/print-qr', component: signedIn(PrintQRPage) },
    { path: '/admin/:username', component: signedIn(AdminPageWrapper) },

    // Legacy routes for backward compatibility
    { path: '/booking', component: signedIn(BookingPage) },

    // Demo state pages
    { path: '/demo', component: signedIn(DemoIndexPage) },
    { path: '/demo/components', component: signedIn(ComponentsStatePage) },
    { path: '/demo/components/progress-button', component: signedIn(ProgressButtonDemoPage) },
    { path: '/demo/login', component: signedIn(LoginStatePage) },
    { path: '/demo/choose-service', component: signedIn(ChooseServiceStatePage) },
    { path: '/demo/choose-duration', component: signedIn(ChooseDurationStatePage) },
    { path: '/demo/finding-slots', component: signedIn(FindingSlotsStatePage) },
    { path: '/demo/choose-slot', component: signedIn(ChooseSlotStatePage) },
    { path: '/demo/confirm', component: signedIn(ConfirmStatePage) },
    { path: '/demo/processing', component: signedIn(ProcessingStatePage) },
    { path: '/demo/receipt', component: signedIn(ReceiptStatePage) },

    // Anything else
    { path: '*', component: LoginWrapper },
  ],
});

function App() {
  return (
    <BookingProvider>
      <div class="min-h-screen flex flex-col">
        <div class="flex-1">
          <AppRouter>{(props) => <RouteErrorLayout {...props} />}</AppRouter>
        </div>
        <Footer />
      </div>
    </BookingProvider>
  );
}

function AppWrapper() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}

export default AppWrapper;
