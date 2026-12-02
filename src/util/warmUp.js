import {API_ENDPOINTS, BASE_URL} from "./apiEndpoints.js";

// Neon sleeps after 5 minutes and Render after 15, so one ping every few minutes is enough
const MIN_INTERVAL_MS = 4 * 60 * 1000;

let lastPing = 0;

// Wakes the free-tier server and database in the background. Never throws and never shows anything.
export const warmUpServer = () => {
    if (!BASE_URL) return;

    const now = Date.now();
    if (now - lastPing < MIN_INTERVAL_MS) return;
    lastPing = now;

    fetch(`${BASE_URL}${API_ENDPOINTS.WARMUP}`, {method: "GET", cache: "no-store"}).catch(() => {
        // Ignored on purpose: the ping is only a courtesy
    });
};