/** A provider's billing account: banner, booking pause and "Notify the provider" (#560). */
import { apiFetch } from '../config/api';
import { type Account, referrerFrom } from '../utils/accountView';

const REFERRER_KEY = 'wellappoint_referrer';

/** A failed read pauses nothing: the server still refuses what a Locked account may not do. */
export async function getAccount(username: string): Promise<Account> {
  try {
    const response = await apiFetch(
      `/api/account?username=${encodeURIComponent(username)}`,
      undefined,
      { auth: true },
    );
    return response.ok ? await response.json() : { locked: false };
  } catch {
    return { locked: false };
  }
}

export async function notifyProvider(username: string): Promise<boolean> {
  const response = await apiFetch('/api/account/notify-provider', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username }),
  }, { auth: true });
  return response.ok;
}

/** Kept across the sign-in and Google redirects that sit between the link and the sign-up. */
export function rememberReferrer(search: string): void {
  const ref = referrerFrom(search);
  if (!ref) return;
  try {
    localStorage.setItem(REFERRER_KEY, ref);
  } catch {
    // Private mode: the sign-up simply has no referrer.
  }
}

export function rememberedReferrer(): string | undefined {
  try {
    return localStorage.getItem(REFERRER_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}
