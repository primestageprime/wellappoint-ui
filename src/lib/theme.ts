// The theme choice. Until someone picks one, the app keeps its own look.
import { createSignal } from 'solid-js';
import { getPersistedTheme, loadTheme, persistTheme, type ThemeId } from '@primestageprime/solid-ui-components';

/** SUI's "default" is not one of the three offered themes: it stands for "none picked". */
const NONE: ThemeId = 'default';

const [theme, setTheme] = createSignal<ThemeId>(getPersistedTheme(NONE));
export { theme };

export const isThemed = (): boolean => theme() !== NONE;

const paint = (id: ThemeId): void => {
  loadTheme(id);
  document.documentElement.setAttribute('data-themed', id);
};

export const restoreTheme = (): void => {
  const stored = getPersistedTheme(NONE);
  if (stored !== NONE) paint(stored);
};

export const pickTheme = (id: ThemeId): void => {
  persistTheme(id);
  setTheme(id);
  paint(id);
};

/** A reload is what takes a loaded theme's styles off again. */
export const useHouseColors = (): void => {
  persistTheme(NONE);
  window.location.reload();
};
