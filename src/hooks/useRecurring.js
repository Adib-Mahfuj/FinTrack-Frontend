import {useCallback, useEffect, useState} from "react";
import axios from "axios";
import toast from "react-hot-toast";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {getErrorMessage} from "../util/errorMessage.js";

// " · 2 transactions added" when the request also created due transactions
const addedSuffix = (created) =>
    created > 0 ? ` · ${created} ${created === 1 ? "transaction" : "transactions"} added` : "";

// Loads the rules and the categories, and wraps the write calls.
// Every write answers with { rules, created }, which replaces the state directly.
export const useRecurring = () => {
    const [overview, setOverview] = useState(null);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = useCallback(async (signal) => {
        setLoading(true);
        setError("");
        try {
            const [ruleResponse, categoryResponse] = await Promise.all([
                axiosConfig.get(API_ENDPOINTS.RECURRING, {signal}),
                axiosConfig.get(API_ENDPOINTS.GET_ALL_CATEGORIES, {signal}),
            ]);
            setOverview(ruleResponse.data);
            setCategories(Array.isArray(categoryResponse.data) ? categoryResponse.data : []);
        } catch (err) {
            if (axios.isCancel(err)) return;
            console.error("Failed to load recurring rules", err);
            setError(getErrorMessage(err, "Failed to load your recurring rules."));
        } finally {
            if (!signal?.aborted) setLoading(false);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        load(controller.signal);
        return () => controller.abort();
    }, [load]);

    // Returns true when the request worked, so the caller knows whether to close its dialog
    const mutate = async (request, successMessage) => {
        try {
            const response = await request();
            setOverview(response.data);
            toast.success(`${successMessage}${addedSuffix(response.data?.created ?? 0)}`);
            return true;
        } catch (err) {
            console.error("Recurring rule request failed", err);
            toast.error(getErrorMessage(err, "Something went wrong. Please try again."));
            return false;
        }
    };

    const createRule = (values) => mutate(() => axiosConfig.post(API_ENDPOINTS.RECURRING, values), "Rule added");

    const updateRule = (id, values) =>
        mutate(() => axiosConfig.put(API_ENDPOINTS.RECURRING_RULE(id), values), "Rule updated");

    const toggleRule = (rule) =>
        rule.status === "ACTIVE"
            ? mutate(() => axiosConfig.post(API_ENDPOINTS.RECURRING_PAUSE(rule.id)), "Rule paused")
            : mutate(() => axiosConfig.post(API_ENDPOINTS.RECURRING_RESUME(rule.id)), "Rule resumed");

    const deleteRule = (id) =>
        mutate(() => axiosConfig.delete(API_ENDPOINTS.RECURRING_RULE(id)), "Rule deleted");

    return {
        overview,
        categories,
        loading,
        error,
        reload: () => load(),
        createRule,
        updateRule,
        toggleRule,
        deleteRule,
    };
};