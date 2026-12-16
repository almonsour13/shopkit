import axios from "axios";

export type FieldErrors = Record<string, string[] | undefined>;

export class ApiClientError extends Error {
    status: number;
    fieldErrors?: FieldErrors;

    constructor(status: number, message: string, fieldErrors?: FieldErrors) {
        super(message);
        this.name = "ApiClientError";
        this.status = status;
        this.fieldErrors = fieldErrors;
    }
}

export function getHttpStatus(error: unknown): number | undefined {
    if (error instanceof ApiClientError) return error.status;

    if (axios.isAxiosError(error)) {
        return error.response?.status;
    }

    if (error && typeof error === "object") {
        if ("status" in error && typeof error.status === "number") {
            return error.status;
        }

        if (
            "response" in error &&
            error.response &&
            typeof error.response === "object" &&
            "status" in error.response &&
            typeof error.response.status === "number"
        ) {
            return error.response.status;
        }
    }

    return undefined;
}

export const api = axios.create({
    timeout: 15_000,
    headers: { Accept: "application/json" },
});

api.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        if (axios.isCancel(error) || !axios.isAxiosError(error)) {
            return Promise.reject(error);
        }

        if (!error.response) {
            return Promise.reject(
                new ApiClientError(0, "Cannot reach the server"),
            );
        }

        const { status, data } = error.response;

        const message =
            typeof data?.message === "string" && data.message
                ? data.message
                : "Something went wrong";

        return Promise.reject(
            new ApiClientError(status, message, data?.fieldErrors),
        );
    },
);

export function errorMessage(error: unknown): string {
    if (error instanceof ApiClientError) {
        if (error.status === 0) {
            return "We couldn't reach the server. Check your connection and try again.";
        }
        if (error.status >= 500) {
            return "Something went wrong. Please try again.";
        }
    }

    return error instanceof Error ? error.message : "Something went wrong";
}
