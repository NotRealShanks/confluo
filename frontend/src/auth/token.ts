const SESSION_TOKEN_KEY = "confluo.session_token";
let inMemoryAccessToken: string | null = null;

export function getToken(): string | null {
  if (inMemoryAccessToken) return inMemoryAccessToken;
  try {
    const stored = sessionStorage.getItem(SESSION_TOKEN_KEY);
    if (stored) {
      inMemoryAccessToken = stored;
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted browsers
  }
  return null;
}

export function setToken(token: string | null): void {
  inMemoryAccessToken = token;
  try {
    if (token) {
      sessionStorage.setItem(SESSION_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(SESSION_TOKEN_KEY);
    }
  } catch {
    // Ignore private mode or storage quota errors
  }
}

export function clearToken(): void {
  inMemoryAccessToken = null;
  try {
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    localStorage.removeItem("confluo.token");
  } catch {
    // Ignore private mode or storage quota errors
  }
}
