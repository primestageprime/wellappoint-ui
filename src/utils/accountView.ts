/** What the billing account means for the screen (roundtuit #560). Pure; the server decides. */

export interface Account {
  locked: boolean;
  /** Present only for the provider or an admin, once billing is switched on. */
  status?: { state: string; balanceCents: number };
}

export interface AccountNotice {
  kind: 'behind' | 'locked';
  title: string;
  detail: string;
}

export function adminNotice(account: Account | null | undefined): AccountNotice | null {
  const status = account?.status;
  if (!status) return null;
  const owed = `$${(status.balanceCents / 100).toFixed(2)}`;
  if (status.state === 'Locked') {
    return {
      kind: 'locked',
      title: 'Your account is paused',
      detail: `${owed} is unpaid. Clients cannot book you and admin tools are off until it is paid.`,
    };
  }
  if (status.state === 'Behind') {
    return {
      kind: 'behind',
      title: 'Your payment is overdue',
      detail: `${owed} is unpaid. Pay it soon to keep online booking on.`,
    };
  }
  return null;
}

/** The referring provider's username from a sign-up link's `?ref=`, if it looks like one. */
export function referrerFrom(search: string): string | null {
  const ref = new URLSearchParams(search).get('ref')?.trim() ?? '';
  return /^[A-Za-z0-9._-]{1,64}$/.test(ref) ? ref : null;
}
