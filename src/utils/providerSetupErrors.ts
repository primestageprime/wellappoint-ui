import { formatBackendError, type BackendErrorBody } from './bookingErrors.ts';

// Why `POST /api/provider/setup` refused, in words a person can act on.
//
// The backend guards setup with `requireAdmin()` (wellappoint:
// src/middleware/requireAdmin.ts): a missing or expired sign-in is a 401, and a
// signed-in account that is not in the ADMIN_EMAILS allowlist is a 403 with the
// bare body `{ error: 'forbidden' }`. Shown as is, that reads as if the person
// typed something wrong; it is about who they are signed in as.

/**
 * Turn a failed provider-setup response into one user-facing message.
 *
 * @param status        HTTP status of the setup response
 * @param body          parsed JSON body (empty object when it was not JSON)
 * @param signedInEmail the account the person is signed in to WellAppoint with
 */
export function describeProviderSetupFailure(
  status: number,
  body: BackendErrorBody,
  signedInEmail: string | undefined,
): string {
  if (status === 403) {
    const who = signedInEmail ? `${signedInEmail} isn't` : "Your account isn't";
    return `${who} allowed to create provider accounts yet. ` +
      'Ask a WellAppoint admin to give it access, then press Complete Setup again. ' +
      'Nothing you entered is wrong.';
  }
  if (status === 401) {
    return 'Your WellAppoint sign-in has expired. Sign in again, then press Complete Setup.';
  }
  return formatBackendError(body, status);
}
