// New: guidance for the change-password form. It only advises; the rules the
// server enforces are still the ones in schema.ts.

export type PasswordChecks = {
    length: boolean;
    mixedCase: boolean;
    number: boolean;
    symbol: boolean;
    long: boolean;
};

export type PasswordStrength = {
    /** 0 = empty or too short, 1 weak, 2 fair, 3 good, 4 strong */
    score: 0 | 1 | 2 | 3 | 4;
    label: "" | "Too short" | "Weak" | "Fair" | "Good" | "Strong";
    checks: PasswordChecks;
};

export function evaluatePassword(password: string): PasswordStrength {
    const checks: PasswordChecks = {
        length: password.length >= 8,
        mixedCase: /[a-z]/.test(password) && /[A-Z]/.test(password),
        number: /\d/.test(password),
        symbol: /[^A-Za-z0-9]/.test(password),
        long: password.length >= 12,
    };

    if (password.length === 0) return { score: 0, label: "", checks };
    if (!checks.length) return { score: 0, label: "Too short", checks };

    const extras = [
        checks.mixedCase,
        checks.number,
        checks.symbol,
        checks.long,
    ].filter(Boolean).length;

    if (extras >= 3) return { score: 4, label: "Strong", checks };
    if (extras === 2) return { score: 3, label: "Good", checks };
    if (extras === 1) return { score: 2, label: "Fair", checks };
    return { score: 1, label: "Weak", checks };
}
