import {useCallback, useEffect, useState} from "react";
import axios from "axios";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";

// GET /dashboard/insights (built from the dashboard path, so there is one place to change it)
const INSIGHTS_ENDPOINT = `${API_ENDPOINTS.DASHBOARD_DATA}/insights`;

// Month comparison, savings rate, top category, trend, upcoming recurring items and budgets at risk.
// A failure only hides the insight cards; the rest of the dashboard keeps working.
const useDashboardInsights = () => {
    const [insights, setInsights] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        const load = async () => {
            setError(false);
            try {
                const response = await axiosConfig.get(INSIGHTS_ENDPOINT, {signal: controller.signal});
                setInsights(response.data ?? null);
            } catch (err) {
                if (axios.isCancel(err)) return; // a newer request replaced this one
                console.error("Failed to load dashboard insights", err);
                setError(true);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };

        load();

        return () => controller.abort();
    }, [reloadKey]);

    // Old insights stay on screen while a reload runs
    const reload = useCallback(() => setReloadKey((key) => key + 1), []);

    return {insights, loading, error, reload};
};

export default useDashboardInsights;