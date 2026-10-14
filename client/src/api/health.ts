const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000';
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

export interface HealthStatus {
  online: boolean;
  isMock: boolean;
  version?: string;
}

/**
 * Checks backend health status. Non-blocking with 3-second timeout.
 */
export async function checkBackendHealth(): Promise<HealthStatus> {
  if (USE_MOCK) {
    return { online: true, isMock: true, version: 'offline-mock' };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3000);

  try {
    const res = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      let version: string | undefined;
      try {
        const data = await res.json();
        version = data.version || data.status;
      } catch {
        // ignore json parse if raw ok
      }
      return { online: true, isMock: false, version };
    }
    return { online: false, isMock: false };
  } catch {
    clearTimeout(timeoutId);
    return { online: false, isMock: false };
  }
}
