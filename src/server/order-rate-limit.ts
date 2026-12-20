import "server-only";

// Online orders need no account, so anyone can send them. These limits stop a
// script from filling the admin review queue while leaving normal shoppers
// alone: a real customer places one or two orders, not dozens.
export const ORDER_WINDOW_MS = 10 * 60 * 1000;
export const MAX_ORDERS_PER_ADDRESS = 5;
// Counts every visitor together, from the database, so it still holds when the
// site runs on several servers (the per-address memory below does not).
export const MAX_ONLINE_ORDERS_PER_WINDOW = 60;

const MAX_TRACKED_ADDRESSES = 10_000;
const attempts = new Map<string, number[]>();

export function getClientAddress(request: Request) {
    const forwardedFor = request.headers.get("x-forwarded-for");

    return (
        forwardedFor?.split(",")[0]?.trim() ||
        request.headers.get("x-real-ip")?.trim() ||
        "unknown"
    );
}

/** Records an order attempt and says whether this address is still allowed. */
export function takeOrderAttempt(address: string, now = Date.now()) {
    const cutoff = now - ORDER_WINDOW_MS;
    const recent = (attempts.get(address) ?? []).filter(
        (time) => time > cutoff,
    );

    if (recent.length >= MAX_ORDERS_PER_ADDRESS) {
        attempts.set(address, recent);
        return {
            allowed: false as const,
            retryAfterSeconds: Math.max(
                1,
                Math.ceil((recent[0] + ORDER_WINDOW_MS - now) / 1000),
            ),
        };
    }

    if (!attempts.has(address) && attempts.size >= MAX_TRACKED_ADDRESSES) {
        const oldest = attempts.keys().next().value;
        if (oldest !== undefined) attempts.delete(oldest);
    }
    attempts.set(address, [...recent, now]);

    return { allowed: true as const, retryAfterSeconds: 0 };
}

export function resetOrderRateLimit() {
    attempts.clear();
}

export const ORDER_RATE_LIMIT_MESSAGE =
    "We're getting a lot of orders right now. Please wait a few minutes and try again, or message us directly.";
