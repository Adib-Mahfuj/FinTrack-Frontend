// Turns any thrown error into a message that is safe to show to the user
export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
    // A request without a response means the server could not be reached at all
    if (error?.request && !error?.response) {
        const message = "Unable to reach the server. Check your connection and try again.";

        // Development only: reveal which API address was attempted
        return import.meta.env.DEV && error.config?.baseURL
            ? `${message} (API: ${error.config.baseURL})`
            : message;
    }

    const data = error?.response?.data;
    if (typeof data === "string" && data.trim()) return data;
    if (data?.message || data?.error) return data.message || data.error;

    // Rate limited without a readable message
    if (error?.response?.status === 429) return "Too many attempts. Please wait a moment and try again.";

    // Plain errors thrown by our own code carry a ready-made message
    if (error?.message && !error?.isAxiosError) return error.message;

    // The server answered without a usable message; in development show the status for quick diagnosis
    return import.meta.env.DEV && error?.response?.status
        ? `${fallback} (HTTP ${error.response.status})`
        : fallback;
};

// Seconds the server asked the client to wait (429 + Retry-After); 0 for any other error
export const getRetryAfterSeconds = (error) => {
    if (error?.response?.status !== 429) return 0;

    const fromHeader = Number(error.response.headers?.["retry-after"]);
    const fromBody = Number(error.response.data?.retryAfterSeconds);
    const seconds = fromHeader > 0 ? fromHeader : fromBody;

    return seconds > 0 ? Math.ceil(seconds) : 0;
};