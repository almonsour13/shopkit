import "server-only";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;
const MAX_TRACKED_KEYS = 10_000;

type AttemptWindow = {
    count: number;
    resetAt: number;
};

const failedAttempts = new Map<string, AttemptWindow>();

export function getLoginAttemptKey(request: Request, username: string) {
    const forwardedFor = request.headers.get("x-forwarded-for");
    const clientAddress =
        forwardedFor?.split(",")[0]?.trim() ||
        request.headers.get("x-real-ip")?.trim() ||
        "unknown";

    return JSON.stringify([clientAddress, username.trim().toLowerCase()]);
}

export function getLoginRateLimit(key: string, now = Date.now()) {
    for (const [trackedKey, window] of failedAttempts) {
        if (window.resetAt <= now) failedAttempts.delete(trackedKey);
    }

    const window = failedAttempts.get(key);
    if (!window || window.count < MAX_FAILED_ATTEMPTS) {
        return { allowed: true as const, retryAfterSeconds: 0 };
    }

    return {
        allowed: false as const,
        retryAfterSeconds: Math.max(1, Math.ceil((window.resetAt - now) / 1000)),
    };
}

export function recordLoginFailure(key: string, now = Date.now()) {
    const current = failedAttempts.get(key);
    if (!current || current.resetAt <= now) {
        if (failedAttempts.size >= MAX_TRACKED_KEYS) {
            const oldestKey = failedAttempts.keys().next().value;
            if (oldestKey) failedAttempts.delete(oldestKey);
        }
        failedAttempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
        return;
    }

    current.count += 1;
}

export function clearLoginFailures(key: string) {
    failedAttempts.delete(key);
}
