/* Single source of truth for the auth token in localStorage.
   Kept in its own module so both the axios layer and the Redux store
   can use it without an import cycle. */

export const TOKEN_KEY = "petlove:token";

export function readToken(): string | null {
  if (typeof localStorage === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function writeToken(token: string): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
}
