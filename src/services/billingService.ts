/**
 * Provider billing (Stripe Checkout + Customer Portal). The server works out which provider the
 * caller is from their Auth0 ID token, so no username is sent. Billing status is shown, never used
 * to hide or block anything.
 */
import { apiFetch } from '../config/api';

export type BillingPlan = 'monthly' | 'annual';

export interface BillingStatus {
  username: string;
  status: string; // '' when the provider has never subscribed
  priceLookupKey: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  lastInvoiceStatus: string;
}

async function post(path: string, body?: unknown): Promise<string> {
  const response = await apiFetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  }, { auth: true });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || typeof data.url !== 'string') {
    throw new Error(data.error || 'Billing is unavailable right now');
  }
  return data.url;
}

/** null when billing is not offered: not configured on the server (503), or not for this user. */
export async function getBillingStatus(): Promise<BillingStatus | null> {
  const response = await apiFetch('/api/billing/status', undefined, { auth: true });
  if (!response.ok) return null;
  return await response.json();
}

/** Sends the browser to Stripe Checkout for the chosen plan. */
export async function startCheckout(plan: BillingPlan): Promise<void> {
  window.location.assign(await post('/api/billing/checkout', { plan }));
}

/** Sends the browser to the Stripe Customer Portal (card, plan switch, cancel, invoices). */
export async function openBillingPortal(): Promise<void> {
  window.location.assign(await post('/api/billing/portal'));
}
