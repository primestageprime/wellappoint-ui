import { Auth0Client } from "@auth0/auth0-spa-js";

let auth0Client: Auth0Client | null = null;

export const setAuth0Client = (client: Auth0Client) => {
  auth0Client = client;
};

export const getAuthToken = async () => {
  if (!auth0Client) {
    console.warn("Auth0 client not initialized when requesting token");
    return null;
  }

  try {
    return await auth0Client.getTokenSilently();
  } catch (e) {
    console.error("Error getting access token:", e);
    return null;
  }
};

/**
 * Raw Auth0 ID token (RS256 JWT). Used as the Bearer credential for
 * provider-authenticated backend routes: the tenant has no API audience, so the
 * access token is an opaque JWE, but the ID token is a verifiable JWS carrying
 * the provider's verified email.
 */
export const getIdTokenRaw = async (): Promise<string | null> => {
  if (!auth0Client) {
    console.warn("Auth0 client not initialized when requesting id token");
    return null;
  }

  try {
    let claims = await auth0Client.getIdTokenClaims();
    // getIdTokenClaims returns the cached ID token as-is. Its lifetime (10 h by
    // default) is shorter than the access token's, so the cache can hold an
    // expired ID token that the backend rejects with 401. Within a minute of
    // expiry, force a refresh (refresh token) and read the new claims.
    const exp = typeof claims?.exp === "number" ? claims.exp : 0;
    if (claims && exp * 1000 - Date.now() < 60_000) {
      try {
        await auth0Client.getTokenSilently({ cacheMode: "off" });
        claims = await auth0Client.getIdTokenClaims();
      } catch (e) {
        console.error("Error refreshing id token:", e);
      }
    }
    return claims?.__raw ?? null;
  } catch (e) {
    console.error("Error getting id token:", e);
    return null;
  }
};
