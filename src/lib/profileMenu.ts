// What the profile menu lists. Pure.
export const SETTINGS_ITEM = 'settings';
export const HOUSE_ITEM = 'house-colors';

/** Settings belongs to the signed-in user's own provider page; "WellAppoint colors" undoes a theme pick. */
export const profileItems = (providerUsername: string | null | undefined, themed: boolean) => [
  ...(providerUsername ? [{ id: SETTINGS_ITEM, label: 'Settings', icon: 'gear' as const }] : []),
  ...(themed ? [{ id: HOUSE_ITEM, label: 'WellAppoint colors', icon: 'close' as const }] : []),
];

/** Signed-in pages only, and never on the page that gets printed. */
export const showsMenu = (signedIn: boolean, pathname: string): boolean =>
  signedIn && !pathname.endsWith('/print-qr');
