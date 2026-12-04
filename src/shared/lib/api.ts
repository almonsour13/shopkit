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
        const url = error.config?.url ?? "";

        // expired/missing admin session → back to login
        if (
            status === 401 &&
            url.startsWith("/api/admin") &&
            typeof window !== "undefined"
        ) {
            window.location.assign("/admin/login");
        }

        const message =
            typeof data?.error === "string" && data.error
                ? data.error
                : "Something went wrong";

        return Promise.reject(
            new ApiClientError(status, message, data?.fieldErrors),
        );
    },
);

export function errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : "Something went wrong";
}
