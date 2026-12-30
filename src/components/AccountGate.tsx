import { toAppAddress } from '../utils/appAddress';
import { createSignal, Show } from 'solid-js';
import { type JSX } from '@solidjs/web';
import { createResource } from '../utils/resource';
import { useLocation, useParams } from '@solidjs/router';
import { Card, PageFrame, SectionHeading, StandardButton } from './visual';
import { getAccount, notifyProvider } from '../services/accountService';
import { adminNotice } from '../utils/accountView';

function useAccount() {
  const params = useParams();
  const username = () => params.username as string;
  const [account] = createResource(username, getAccount);
  return { username, account };
}

/** The overdue or paused notice for the signed-in provider. Renders nothing in good standing. */
export function AccountBanner() {
  const { username, account } = useAccount();
  const location = useLocation();
  return (
    <Show when={adminNotice(account())}>
      {(notice) => (
        <div
          role="alert"
          class={notice().kind === 'locked'
            ? 'max-w-4xl mx-auto my-3 px-4 py-3 rounded border bg-red-50 border-red-200 text-red-800'
            : 'max-w-4xl mx-auto my-3 px-4 py-3 rounded border bg-amber-50 border-amber-200 text-amber-800'}
        >
          <p class="font-semibold">{notice().title}</p>
          <p class="text-sm">{notice().detail}</p>
          <Show when={!location.pathname.endsWith('/settings')}>
            <a href={toAppAddress(`/admin/${username()}/settings`)} class="text-sm underline">
              Go to billing
            </a>
          </Show>
        </div>
      )}
    </Show>
  );
}

/** Admin pages: the banner on top, and in place of the page when the account is paused. */
export function AdminAccountGate(props: { children: JSX.Element }) {
  const { account } = useAccount();
  return (
    <Show when={account()}>
      {(a) => (
        <>
          <AccountBanner />
          <Show when={!a().locked}>{props.children}</Show>
        </>
      )}
    </Show>
  );
}

/** Client booking pages: a paused provider cannot be booked, but can be told someone tried. */
export function BookingAccountGate(props: { children: JSX.Element }) {
  const { username, account } = useAccount();
  const [sent, setSent] = createSignal<boolean | null>(null);
  const [busy, setBusy] = createSignal(false);

  const notify = async () => {
    setBusy(true);
    setSent(await notifyProvider(username()).catch(() => false));
    setBusy(false);
  };

  return (
    <Show when={account()}>
      {(a) => (
        <Show when={a().locked} fallback={props.children}>
          <PageFrame>
            <div class="max-w-md mx-auto p-6">
              <Card>
                <SectionHeading>Online booking is paused</SectionHeading>
                <p class="text-sm text-muted-foreground mb-4">
                  This provider is not taking online bookings right now.
                </p>
                <Show
                  when={sent() === true}
                  fallback={
                    <>
                      <StandardButton onClick={notify} disabled={busy()}>
                        Notify the provider
                      </StandardButton>
                      <Show when={sent() === false}>
                        <p class="text-sm text-red-800 mt-3">
                          We could not send that. Please try again.
                        </p>
                      </Show>
                    </>
                  }
                >
                  <p class="text-sm text-green-800">The provider has been emailed.</p>
                </Show>
              </Card>
            </div>
          </PageFrame>
        </Show>
      )}
    </Show>
  );
}
