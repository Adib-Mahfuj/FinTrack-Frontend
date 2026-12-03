import {useCallback, useEffect, useState} from "react";
import axios from "axios";
import toast from "react-hot-toast";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {getErrorMessage} from "../util/errorMessage.js";

// Loads the budget overview and the expense categories, and wraps the three write calls.
// Every write answers with the refreshed overview, which replaces the state directly.
export const useBudgets = () => {
    const [overview, setOverview] = useState(null);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = useCallback(async (signal) => {
        setLoading(true);
        setError("");
        try {
            const [budgetResponse, categoryResponse] = await Promise.all([
                axiosConfig.get(API_ENDPOINTS.BUDGETS, {signal}),
                axiosConfig.get(API_ENDPOINTS.CATEGORY_BY_TYPE("expense"), {signal}),
            ]);
            setOverview(budgetResponse.data);
            setCategories(Array.isArray(categoryResponse.data) ? categoryResponse.data : []);
        } catch (err) {
            if (axios.isCancel(err)) return;
            console.error("Failed to load budgets", err);
            setError(getErrorMessage(err, "Failed to load your budgets."));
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
            toast.success(successMessage);
            return true;
        } catch (err) {
            console.error("Budget request failed", err);
            toast.error(getErrorMessage(err, "Something went wrong. Please try again."));
            return false;
        }
    };

    const createBudget = (values) =>
        mutate(() => axiosConfig.post(API_ENDPOINTS.BUDGETS, values), "Budget added");

    const updateBudget = (id, amountLimit) =>
        mutate(() => axiosConfig.put(API_ENDPOINTS.BUDGET(id), {amountLimit}), "Budget updated");

    const deleteBudget = (id) =>
        mutate(() => axiosConfig.delete(API_ENDPOINTS.BUDGET(id)), "Budget deleted");

    return {
        overview,
        categories,
        loading,
        error,
        reload: () => load(),
        createBudget,
        updateBudget,
        deleteBudget,
    };
};