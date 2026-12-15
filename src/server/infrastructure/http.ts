import { NextResponse } from "next/server";

const NO_STORE = { "Cache-Control": "private, no-store" };

export const json = (body: unknown, statusOrInit: number | ResponseInit = 200) =>
    NextResponse.json(
        body,
        typeof statusOrInit === "number"
            ? { status: statusOrInit, headers: NO_STORE }
            : { ...statusOrInit, headers: statusOrInit.headers ?? NO_STORE },
    );
