/** Every app page lives under this; "/" itself belongs to the marketing site. */
export const APP_BASE = '/app';

/**
 * The /app address for a path. Booking links, QR codes and emails handed out
 * before the move have no /app, so they are rewritten on arrival.
 */
export function toAppAddress(pathname: string): string {
  if (pathname === APP_BASE || pathname.startsWith(`${APP_BASE}/`)) return pathname;
  return pathname === '/' ? APP_BASE : `${APP_BASE}${pathname}`;
}

/**
 * Whether this arrival gets the marketing page: the front page, signed out, and
 * not on the way back from the sign-in screen (which returns to "/").
 */
export function showsMarketing(pathname: string, search: string, storageKeys: string[]): boolean {
  if (pathname !== '/') return false;
  const query = new URLSearchParams(search);
  if (query.has('state') && (query.has('code') || query.has('error'))) return false;
  return !storageKeys.some((key) => key.startsWith('@@auth0spajs@@'));
}
