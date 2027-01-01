import { Show } from 'solid-js';
import { useLocation, useNavigate } from '@solidjs/router';
import { UserMenu } from '@primestageprime/solid-ui-components';
import { useAuth } from '../auth/AuthProvider';
import { apiFetch } from '../config/api';
import { HOUSE_ITEM, SETTINGS_ITEM, profileItems, showsMenu } from '../lib/profileMenu';
import { isThemed, pickTheme, theme, useHouseColors } from '../lib/theme';
import { toAppAddress } from '../utils/appAddress';
import { createResource } from '../utils/resource';

/** The account menu in the top right corner of every signed-in page. */
export function ProfileMenu() {
  const auth = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Looked up again on each page, so someone who has just become a provider gets Settings without a reload.
  const [provider] = createResource(
    () => auth.user()?.email && ([auth.user()!.email!, location.pathname] as const),
    async ([email]) => {
      const response = await apiFetch(`/api/provider/me?email=${encodeURIComponent(email)}`, undefined, { auth: true });
      if (!response.ok) throw new Error(`Provider lookup failed with status ${response.status}`);
      const data = await response.json();
      return data.exists ? (data.username as string) : null;
    },
  );
  // A failed lookup costs the Settings row, never the menu: Sign out must stay reachable.
  const username = () => (provider.error ? null : provider());

  const select = (id: string) => {
    if (id === SETTINGS_ITEM) navigate(toAppAddress(`/admin/${username()}/settings`));
    else if (id === HOUSE_ITEM) useHouseColors();
  };

  return (
    <Show when={showsMenu(auth.isAuthenticated(), location.pathname)}>
      <div class="profile-menu">
        <UserMenu
          user={{
            name: auth.user()?.name ?? '',
            email: auth.user()?.email ?? '',
            imageSrc: auth.user()?.picture,
          }}
          items={profileItems(username(), isThemed())}
          theme={{ value: theme(), onChange: pickTheme }}
          onSelect={select}
          onSignIn={() => auth.login()}
          onSignOut={() => auth.logout()}
        />
      </div>
    </Show>
  );
}
