const GAS_URL_KEY = 'sid_gas_webapp_url';
const GAS_TOKEN_KEY = 'sid_gas_session_token';

export function getGasUrl(): string {
  const envUrl = (import.meta as { env?: Record<string, string> }).env?.VITE_GAS_URL;
  return localStorage.getItem(GAS_URL_KEY) || envUrl || '';
}

export function setGasUrl(url: string): void {
  const clean = url.trim();
  if (clean) {
    localStorage.setItem(GAS_URL_KEY, clean);
  } else {
    localStorage.removeItem(GAS_URL_KEY);
  }
}

export function getGasToken(): string {
  return localStorage.getItem(GAS_TOKEN_KEY) || '';
}

export function setGasToken(token: string | null): void {
  if (token) {
    localStorage.setItem(GAS_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(GAS_TOKEN_KEY);
  }
}

export async function callGasApi<T = unknown>(
  action: string,
  payload: Record<string, unknown> = {},
  customUrl?: string
): Promise<{ ok: boolean; data?: T; token?: string; user?: unknown; error?: string }> {
  const url = (customUrl ?? getGasUrl()).trim();
  if (!url) {
    return { ok: false, error: 'URL Google Apps Script belum dikonfigurasi.' };
  }

  try {
    // Gunakan text/plain agar tidak memicu preflight CORS pada Google Apps Script
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action,
        token: getGasToken(),
        payload,
      }),
    });
    const json = await res.json();
    return json;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Gagal terhubung ke Google Apps Script.',
    };
  }
}
