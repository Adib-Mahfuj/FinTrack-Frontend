import {useCallback, useEffect, useRef, useState} from "react";
import axios from "axios";
import moment from "moment";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {fetchTransactionsInRange, getMonthRange} from "../util/transactionApi.js";

// Falls back to the controller path when the constant is not defined
const DASHBOARD_ENDPOINT = API_ENDPOINTS.DASHBOARD_DATA ?? "/dashboard";

const EMPTY_DATA = {incomes: [], expenses: [], totals: null};

// All-time totals ({ totalBalance, totalIncome, totalExpense }) from the dashboard endpoint
const fetchTotals = async (signal) => {
    const response = await axiosConfig.get(DASHBOARD_ENDPOINT, {signal});
    return response.data ?? null;
};

// Loads the current month for both types, plus the all-time totals.
// The month-over-month comparison comes from useDashboardInsights, so no old rows are downloaded here.
const useDashboardData = () => {
    const [data, setData] = useState(EMPTY_DATA);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const hasLoaded = useRef(false);

    useEffect(() => {
        const controller = new AbortController();
        const {signal} = controller;
        const [monthStart, monthEnd] = getMonthRange(moment());

        const load = async () => {
            setError(false);
            // Keep existing data on screen while refreshing; skeletons are for the first load only
            if (!hasLoaded.current) setLoading(true);

            try {
                const [incomes, expenses, totals] = await Promise.all([
                    fetchTransactionsInRange("income", monthStart, monthEnd, signal),
                    fetchTransactionsInRange("expense", monthStart, monthEnd, signal),
                    // Totals are optional: a failure here must not break the whole page
                    fetchTotals(signal).catch((err) => {
                        if (axios.isCancel(err)) throw err;
                        return null;
                    }),
                ]);
                setData({incomes, expenses, totals});
                hasLoaded.current = true;
            } catch (err) {
                if (axios.isCancel(err)) return; // a newer request replaced this one
                console.error("Failed to load dashboard data", err);
                setError(true);
            } finally {
                if (!signal.aborted) setLoading(false);
            }
        };

        load();

        return () => controller.abort();
    }, [reloadKey]);

    const reload = useCallback(() => setReloadKey((key) => key + 1), []);

    return {...data, loading, error, reload};
};

export default useDashboardData;