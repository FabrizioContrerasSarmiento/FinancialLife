import "server-only";

interface WindowState {
  count: number;
  expiresAt: number;
}

const windows = new Map<string, WindowState>();
const MAX_WINDOWS = 5000;

export function checkAssistantRateLimit(
  uid: string,
  now = Date.now(),
): { limited: boolean; retryAfter: number } {
  let current = windows.get(uid);
  if (!current && windows.size >= MAX_WINDOWS) {
    for (const [key, value] of windows) {
      if (value.expiresAt <= now) windows.delete(key);
    }
    if (windows.size >= MAX_WINDOWS) {
      const oldestKey = windows.keys().next().value;
      if (oldestKey) windows.delete(oldestKey);
    }
    current = windows.get(uid);
  }
  const state =
    !current || current.expiresAt <= now
      ? { count: 1, expiresAt: now + 60_000 }
      : { count: current.count + 1, expiresAt: current.expiresAt };
  windows.set(uid, state);

  return {
    limited: state.count > 10,
    retryAfter: Math.max(1, Math.ceil((state.expiresAt - now) / 1000)),
  };
}
