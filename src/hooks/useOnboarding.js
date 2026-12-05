import {useCallback, useEffect, useState} from "react";
import axios from "axios";
import toast from "react-hot-toast";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {getErrorMessage} from "../util/errorMessage.js";

const isComplete = (status) =>
    status.hasTransaction && status.hasBudget && status.hasRecurring && status.currencyChosen;

// State of the getting-started checklist. The server derives every step from the user's real data and stores
// only "dismissed". A failed load simply hides the checklist: it is never worth blocking the dashboard for.
const useOnboarding = () => {
    const [status, setStatus] = useState(null);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        axiosConfig
            .get(API_ENDPOINTS.ONBOARDING, {signal: controller.signal})
            .then(({data}) => setStatus(data))
            .catch((error) => {
                if (axios.isCancel(error)) return;
                console.error("Failed to load the onboarding status", error);
            });

        return () => controller.abort();
    }, [reloadKey]);

    const reload = useCallback(() => setReloadKey((key) => key + 1), []);

    // Hides the checklist at once and restores it if the server could not save that
    const dismiss = useCallback(async () => {
        setStatus((previous) => previous && {...previous, dismissed: true});
        try {
            const {data} = await axiosConfig.post(API_ENDPOINTS.ONBOARDING_DISMISS);
            setStatus(data);
        } catch (error) {
            console.error("Failed to hide the checklist", error);
            setStatus((previous) => previous && {...previous, dismissed: false});
            toast.error(getErrorMessage(error, "Could not hide the checklist. Please try again."));
        }
    }, []);

    const visible = Boolean(status) && !status.dismissed && !isComplete(status);

    return {status, visible, reload, dismiss};
};

export default useOnboarding;