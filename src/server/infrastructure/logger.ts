import "server-only";

export type LogLevel = "debug" | "info" | "warn" | "error" | "silent";

export type LogFields = Record<string, unknown>;

export interface Logger {
    debug(message: string, fields?: LogFields): void;
    info(message: string, fields?: LogFields): void;
    warn(message: string, fields?: LogFields): void;
    error(message: string, fields?: LogFields): void;
    child(fields: LogFields): Logger;
}

const LEVEL_PRIORITY: Record<LogLevel, number> = {
    debug: 10,
    info: 20,
    warn: 30,
    error: 40,
    silent: Number.POSITIVE_INFINITY,
};

const REDACTED = "[REDACTED]";
const MAX_DEPTH = 5;
const MAX_ARRAY_ITEMS = 20;

const SENSITIVE_KEY =
    /pass(word|phrase|wd)?|secret|token|api[-_]?key|authorization|cookie|session|credential|private[-_]?key/i;

const SENSITIVE_ASSIGNMENT =
    /\b(password|passwd|pwd|passphrase|secret|token|api[-_]?key|access[-_]?token|refresh[-_]?token|authorization|cookie|session|credential)\b(\s*[:=]\s*)("?)([^"'&\s,;}]+)\3/gi;

const URL_CREDENTIALS = /([a-z][a-z0-9+.-]*:\/\/)([^:@/\s]+):([^@/\s]+)@/gi;

const BEARER_TOKEN = /\b(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi;

function resolveLevel(): LogLevel {
    const configured = process.env.LOG_LEVEL?.trim().toLowerCase();
    if (configured && configured in LEVEL_PRIORITY) {
        return configured as LogLevel;
    }
    return process.env.NODE_ENV === "test" ? "silent" : "info";
}

function redactText(value: string) {
    return value
        .replace(URL_CREDENTIALS, `$1$2:${REDACTED}@`)
        .replace(BEARER_TOKEN, `$1${REDACTED}`)
        .replace(SENSITIVE_ASSIGNMENT, `$1$2$3${REDACTED}$3`);
}

function serializeError(
    error: Error,
    depth: number,
    seen: WeakSet<object>,
): Record<string, unknown> {
    const serialized: Record<string, unknown> = {
        name: error.name,
        message: redactText(error.message),
    };

    if (error.stack) serialized.stack = redactText(error.stack);

    const code = (error as { code?: unknown }).code;
    if (typeof code === "string" || typeof code === "number") {
        serialized.code = code;
    }

    if (error.cause !== undefined && depth < MAX_DEPTH) {
        serialized.cause = serializeValue(error.cause, depth + 1, seen);
    }

    return serialized;
}

function serializeValue(
    value: unknown,
    depth = 0,
    seen = new WeakSet<object>(),
): unknown {
    if (value === null || value === undefined) return value;
    if (typeof value === "string") return redactText(value);
    if (typeof value === "number") {
        return Number.isFinite(value) ? value : String(value);
    }
    if (typeof value === "boolean") return value;
    if (typeof value === "bigint") return value.toString();
    if (typeof value === "symbol" || typeof value === "function") {
        return `[${typeof value}]`;
    }
    if (value instanceof Date) return value.toISOString();
    if (value instanceof Error) return serializeError(value, depth, seen);

    if (depth >= MAX_DEPTH) return "[Truncated]";
    if (seen.has(value)) return "[Circular]";
    seen.add(value);

    if (Array.isArray(value)) {
        return value
            .slice(0, MAX_ARRAY_ITEMS)
            .map((item) => serializeValue(item, depth + 1, seen));
    }

    const result: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
        result[key] = SENSITIVE_KEY.test(key)
            ? REDACTED
            : serializeValue(item, depth + 1, seen);
    }
    return result;
}

function serializeFields(fields: LogFields): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(fields)) {
        if (value === undefined) continue;
        result[key] = SENSITIVE_KEY.test(key)
            ? REDACTED
            : serializeValue(value);
    }
    return result;
}

type ActiveLevel = Exclude<LogLevel, "silent">;

function write(
    level: ActiveLevel,
    bound: LogFields,
    message: string,
    fields?: LogFields,
) {
    if (LEVEL_PRIORITY[level] < LEVEL_PRIORITY[resolveLevel()]) return;

    const time = new Date().toISOString();
    const safeMessage = redactText(message);
    const entry = {
        ...serializeFields(bound),
        ...(fields ? serializeFields(fields) : {}),
        level,
        time,
        message: safeMessage,
    };

    let line: string;
    try {
        line = JSON.stringify(entry);
    } catch {
        line = JSON.stringify({
            level,
            time,
            message: safeMessage,
            error: "Unable to serialize log fields",
        });
    }

    if (level === "error") console.error(line);
    else if (level === "warn") console.warn(line);
    else if (level === "debug") console.debug(line);
    else console.info(line);
}

function createLogger(bound: LogFields): Logger {
    return {
        debug: (message, fields) => write("debug", bound, message, fields),
        info: (message, fields) => write("info", bound, message, fields),
        warn: (message, fields) => write("warn", bound, message, fields),
        error: (message, fields) => write("error", bound, message, fields),
        child: (fields) => createLogger({ ...bound, ...fields }),
    };
}

export const logger: Logger = createLogger({});
