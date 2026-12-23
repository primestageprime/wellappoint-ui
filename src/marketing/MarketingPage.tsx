import { APP_BASE } from '../utils/appAddress';
import logo from './logo.svg';
import './marketing.css';

// Copy rules (Peter, 2026-12-23): $40/mo and $384/yr, contact hello@primestage.dev,
// no HIPAA, security, travel-time or client email reminder claims until he clears them.
// Plain links on purpose: each one loads the app afresh.
export function MarketingPage() {
  return (
    <div class="marketing">
      <header class="wrap bar">
        <a class="brand" href="/">
          <img src={logo} alt="" width="40" height="40" /> WellAppoint
        </a>
        <a class="button small" href={APP_BASE}>Log in</a>
      </header>
      <main class="wrap">
        <section class="hero">
          <img src={logo} alt="WellAppoint" width="120" height="120" />
          <h1>Scheduling that books itself</h1>
          <p class="lead">Your clients pick a time from your link or QR code. It goes on your calendar, and theirs.</p>
          <a class="button" href={APP_BASE}>Get started with Google</a>
        </section>

        <section class="paper">
          <h2>How it works</h2>
          <ol>
            <li><strong>Mark when you're free.</strong> Add open blocks to a WellAppoint calendar in your Google Calendar.</li>
            <li><strong>List your services.</strong> Name, length, setup and cleanup time, location. It is a plain Google Sheet you can change any time.</li>
            <li><strong>Share your link.</strong> Send it, or print the QR code.</li>
            <li><strong>Get booked.</strong> Clients see the times that fit, including your setup and cleanup.</li>
          </ol>
        </section>

        <section class="cards">
          <article class="paper"><h3>No phone tag</h3><p>Clients find a time on their own, from your link.</p></article>
          <article class="paper"><h3>On both calendars</h3><p>Each booking goes on your calendar, and your client is invited.</p></article>
          <article class="paper"><h3>Easy changes</h3><p>Cancel or reschedule without starting over.</p></article>
          <article class="paper"><h3>Office or house calls</h3><p>Offer visits where you work, or where your client is.</p></article>
        </section>

        <section class="paper price">
          <h2>Price</h2>
          <p><strong>$40/mo</strong> or <strong>$384/yr</strong> for providers.</p>
          <a class="button" href={`${APP_BASE}/admin/create-provider`}>Register as a provider</a>
        </section>

        <section class="paper">
          <h2>Booking an appointment?</h2>
          <p>Open the link your provider sent you, or scan their QR code. You sign in with a Google account to book.</p>
        </section>

        <section class="hero closing">
          <h2>Ready to stop playing phone tag?</h2>
          <a class="button" href={APP_BASE}>Get started with Google</a>
        </section>
      </main>
      <footer class="wrap">
        <p>Keep coming back to the Well.</p>
        <p>Questions? <a class="link" href="mailto:hello@primestage.dev">hello@primestage.dev</a></p>
        <p>
          <a class="link" href={`${APP_BASE}/terms`}>Terms</a> · <a class="link" href={`${APP_BASE}/privacy`}>Privacy</a>
        </p>
      </footer>
    </div>
  );
}
