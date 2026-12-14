import { NextResponse } from "next/server";

const NO_STORE = { "Cache-Control": "private, no-store" };

export const json = (body: unknown, status = 200) =>
    NextResponse.json(body, { status, headers: NO_STORE });
