import {useCallback, useEffect, useState} from "react";
import axios from "axios";
import toast from "react-hot-toast";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {getErrorMessage} from "../util/errorMessage.js";

// Categories of one type ("income" | "expense"), loaded whenever `enabled` turns true or the type changes.
// addStarterCategories() creates the missing starter set of that type and reloads the list.
const useCategoriesByType = (type, enabled = true) => {
    // The last finished request; loading is derived from it, so no state is set synchronously in the effect
    const [result, setResult] = useState({requestKey: null, type: null, categories: []});
    const [reloadKey, setReloadKey] = useState(0);

    const requestKey = `${type}:${reloadKey}`;

    useEffect(() => {
        if (!enabled) return;

        const controller = new AbortController();

        axiosConfig
            .get(API_ENDPOINTS.CATEGORY_BY_TYPE(type), {signal: controller.signal})
            .then((response) =>
                setResult({requestKey, type, categories: Array.isArray(response.data) ? response.data : []})
            )
            .catch((error) => {
                if (axios.isCancel(error)) return;
                console.error(`Failed to fetch ${type} categories`, error);
                toast.error(error.response?.data?.message || `Failed to fetch ${type} categories`);
                setResult({requestKey, type, categories: []});
            });

        return () => controller.abort();
    }, [enabled, type, requestKey]);

    const addStarterCategories = useCallback(async () => {
        try {
            await axiosConfig.post(API_ENDPOINTS.STARTER_CATEGORIES, null, {params: {type}});
            setReloadKey((key) => key + 1);
        } catch (error) {
            console.error("Failed to add starter categories", error);
            toast.error(getErrorMessage(error, "Could not add the starter categories. Please try again."));
        }
    }, [type]);

    // Never show the list of another type while this one is loading
    const categories = result.type === type ? result.categories : [];
    const loading = enabled && result.requestKey !== requestKey;

    return {categories, loading, addStarterCategories};
};

export default useCategoriesByType;