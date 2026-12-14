const MAX_PAGE = 10_000;

/** Reads ?page= and ?limit= safely: whole numbers only, clamped to sane bounds. */
export function parsePagination(
    sp: URLSearchParams,
    { defaultLimit = 20, maxLimit = 100 } = {},
) {
    const page = Math.min(
        MAX_PAGE,
        Math.max(1, Math.trunc(Number(sp.get("page"))) || 1),
    );
    const limit = Math.min(
        maxLimit,
        Math.max(1, Math.trunc(Number(sp.get("limit"))) || defaultLimit),
    );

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
