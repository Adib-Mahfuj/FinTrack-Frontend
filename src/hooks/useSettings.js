import {useEffect, useState, useSyncExternalStore} from "react";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {applySettings, getSettings, getSettingsVersion, subscribeSettings} from "../util/currencySettings.js";

const CACHE_PREFIX = "fintrack.settings.";

// Survives page changes, so the settings are fetched once per session and user
let loadedUserId = null;

const readCache = (userId) => {
    try {
        const raw = localStorage.getItem(`${CACHE_PREFIX}${userId}`);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null; // storage unavailable or corrupted: ignore the cache
    }
};

export const cacheSettings = (userId, settings) => {
    try {
        localStorage.setItem(`${CACHE_PREFIX}${userId}`, JSON.stringify(settings));
    } catch {
        // storage unavailable: the settings simply are not cached
    }
};

// Current settings; re-renders the component when they change
export const useSettings = () => useSyncExternalStore(subscribeSettings, getSettings);

// Changes on every real settings change; used as a React key to remount the page content
export const useSettingsVersion = () => useSyncExternalStore(subscribeSettings, getSettingsVersion);

// Loads the user's settings once. Returns true when the page content may render.
export const useSettingsLoader = (userId) => {
    const [ready, setReady] = useState(() => Boolean(userId) && loadedUserId === userId);

    useEffect(() => {
        if (!userId) {
            setReady(false);
            return;
        }
        if (loadedUserId === userId) {
            setReady(true);
            return;
        }

        // A cached copy lets the first paint use the right format
        const cached = readCache(userId);
        if (cached) {
            applySettings(cached);
            setReady(true);
        }

        let active = true;

        axiosConfig
            .get(API_ENDPOINTS.SETTINGS)
            .then((response) => {
                applySettings(response.data);
                cacheSettings(userId, response.data);
            })
            .catch((error) => {
                // The defaults keep the app usable
                console.error("Failed to load settings", error);
            })
            .finally(() => {
                loadedUserId = userId;
                if (active) setReady(true);
            });

        return () => {
            active = false;
        };
    }, [userId]);

    return ready;
};