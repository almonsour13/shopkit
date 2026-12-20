const MAX_PAGE = 10_000;

/** Reads ?page= and ?limit= safely: whole numbers only, clamped to sane bounds. */
export function parsePagination(
    sp: URLSearchParams,
    { defaultLimit = 20, maxLimit = 100 } = {},
) {
    // Anything that is not a whole number of at least 1 falls back to the
    // default, so ?limit=-1 behaves like ?limit=0 instead of returning one row.
    const wholeNumber = (value: string | null) => {
        const number = Math.trunc(Number(value));
        return Number.isFinite(number) && number >= 1 ? number : null;
    };
    const page = Math.min(MAX_PAGE, wholeNumber(sp.get("page")) ?? 1);
    const limit = Math.min(maxLimit, wholeNumber(sp.get("limit")) ?? defaultLimit);

    return { page, limit, skip: (page - 1) * limit };
}

export function buildMeta(page: number, limit: number, total: number) {
    return {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
    };
}
