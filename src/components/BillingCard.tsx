import { createSignal, Show } from 'solid-js';
import { createResource } from '../utils/resource';
import { Card, SectionHeading, StandardButton } from './visual';
import {
  type BillingPlan,
  getBillingStatus,
  openBillingPortal,
  startCheckout,
} from '../services/billingService';

const PLAN_LABEL: Record<string, string> = {
  wellappoint_monthly: '$40 per month',
  wellappoint_annual: '$384 per year',
};

/**
 * Subscription entry point on the provider settings page. Informational only.
 * Renders nothing until GET /api/billing/status answers OK, so the card stays hidden while the
 * server has no Stripe configuration (503) or does not offer billing to this user.
 */
export function BillingCard() {
  const [status] = createResource(getBillingStatus);
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);
  const returned = new URLSearchParams(window.location.search).get('billing');

  const go = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };
  const subscribe = (plan: BillingPlan) => go(() => startCheckout(plan));
  const hasSubscription = () => Boolean(status()?.status && status()?.status !== 'canceled');
  const until = () => {
    const end = status()?.currentPeriodEnd;
    return end ? new Date(end).toLocaleDateString() : '';
  };

  return (
    <Show when={!status.loading && !status.error && status() !== null}>
      <Card class="mb-6">
        <SectionHeading>Billing</SectionHeading>
        <Show when={returned === 'success'}>
          <p class="text-sm text-green-800 mb-3">Thanks! Your subscription is being set up.</p>
        </Show>
        <Show when={error()}>
          <p class="text-sm text-red-800 mb-3">{error()}</p>
        </Show>
        <Show
          when={hasSubscription()}
          fallback={
            <div class="space-y-3">
              <p class="text-sm text-muted-foreground">
                Subscribe to WellAppoint: $40 per month, or $384 per year (20% off). Tax may apply.
              </p>
              <div class="flex gap-3 flex-wrap">
                <StandardButton onClick={() => subscribe('monthly')} disabled={busy()}>
                  Subscribe monthly
                </StandardButton>
                <StandardButton onClick={() => subscribe('annual')} disabled={busy()}>
                  Subscribe annually
                </StandardButton>
              </div>
            </div>
          }
        >
          <div class="space-y-3">
            <p class="text-sm">
              <strong>Plan:</strong> {PLAN_LABEL[status()?.priceLookupKey ?? ''] ?? 'WellAppoint'}
              {' · '}
              <strong>Status:</strong> {status()?.status}
              <Show when={until()}>
                {' · '}
                {status()?.cancelAtPeriodEnd ? 'ends' : 'renews'} {until()}
              </Show>
            </p>
            <Show when={status()?.lastInvoiceStatus === 'payment_failed'}>
              <p class="text-sm text-amber-800">
                Your last payment did not go through. Please update your card.
              </p>
            </Show>
            <StandardButton onClick={() => go(openBillingPortal)} disabled={busy()}>
              Manage billing
            </StandardButton>
          </div>
        </Show>
      </Card>
    </Show>
  );
}
