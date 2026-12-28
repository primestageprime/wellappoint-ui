import { Show } from 'solid-js';
import { Router, Route, useLocation, type RouteSectionProps } from '@solidjs/router';
import { AuthProvider, useAuth } from './auth/AuthProvider';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { BookingProvider } from './stores/bookingStore';
import { ServicesProvider } from './stores/servicesStore';
import { CalendarProvider } from './stores/calendarStore';
import { AdminProvider } from './stores/adminStore';
import { APP_BASE } from './utils/appAddress';
import { AdminAccountGate, BookingAccountGate } from './components/AccountGate';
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
    <Show when={location.pathname} keyed>
      <AppErrorBoundary scope="this page">{props.children}</AppErrorBoundary>
    </Show>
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

function App() {
  const auth = useAuth();

  return (
    <BookingProvider>
      <div class="min-h-screen flex flex-col">
        <div class="flex-1">
          <Router base={APP_BASE} root={RouteErrorLayout}>
            {/* Public pages - always accessible without authentication */}
            <Route path="/privacy" component={PrivacyPolicyPage} />
            <Route path="/terms" component={TermsPage} />
            <Route path="/manage/:token" component={ManagePage} />

            <Show when={auth.isAuthenticated()}>
              {/* Default route - redirect to user's provider page */}
              <Route path="/" component={LandingPage} />
              
              {/* Client-facing landing page */}
              <Route path="/:username" component={ClientLandingWrapper} />

              {/* Booking flow (moved from /:username) */}
              <Route path="/:username/book" component={ProviderBookingPageWrapper} />
              
              {/* Provider re-authentication */}
              <Route path="/:username/authorize" component={ProviderReauthPage} />
              
              {/* Provider signup QR code page */}
              <Route path="/provider" component={ProviderSignupQRPage} />
              
              {/* Admin routes - specific routes must come before dynamic :username route */}
              <Route path="/admin/create-provider" component={CreateProviderPage} />
              <Route path="/admin/providers" component={ProvidersPage} />
              <Route path="/admin/oauth-setup" component={OAuthSetupPage} />
              <Route path="/admin/oauth-callback" component={OAuthCallbackPage} />
              <Route path="/admin/:username/headshot" component={HeadshotSettingsPage} />
              <Route path="/admin/:username/settings" component={ProviderSettingsPage} />
              <Route path="/admin/:username/book" component={ProviderBookingForClientWrapper} />
              <Route path="/admin/:username/print-qr" component={PrintQRPage} />
              <Route path="/admin/:username" component={AdminPageWrapper} />
              
              {/* Legacy routes for backward compatibility */}
              <Route path="/booking" component={BookingPage} />
              
              {/* Demo state pages */}
              <Route path="/demo" component={DemoIndexPage} />
              <Route path="/demo/components" component={ComponentsStatePage} />
              <Route path="/demo/components/progress-button" component={ProgressButtonDemoPage} />
              <Route path="/demo/login" component={LoginStatePage} />
              <Route path="/demo/choose-service" component={ChooseServiceStatePage} />
              <Route path="/demo/choose-duration" component={ChooseDurationStatePage} />
              <Route path="/demo/finding-slots" component={FindingSlotsStatePage} />
              <Route path="/demo/choose-slot" component={ChooseSlotStatePage} />
              <Route path="/demo/confirm" component={ConfirmStatePage} />
              <Route path="/demo/processing" component={ProcessingStatePage} />
              <Route path="/demo/receipt" component={ReceiptStatePage} />
            </Show>
            
            {/* Login route - accessible when not authenticated */}
            <Route path="*" component={LoginWrapper} />
          </Router>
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
