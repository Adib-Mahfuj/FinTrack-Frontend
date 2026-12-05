import {useCallback, useEffect, useState} from "react";
import axios from "axios";
import toast from "react-hot-toast";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {getErrorMessage} from "../util/errorMessage.js";

const isComplete = (status) =>
    status.hasTransaction && status.hasBudget && status.hasRecurring && status.currencyChosen;

// State of the welcome setup and the getting-started checklist. The server derives every checklist step from
// the user's real data and stores only "welcomeCompleted" and "dismissed". A failed load never blocks the app:
// the checklist stays hidden and the welcome page lets the user through (see loadFailed).
const useOnboarding = () => {
    const [status, setStatus] = useState(null);
    const [loadFailed, setLoadFailed] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        axiosConfig
            .get(API_ENDPOINTS.ONBOARDING, {signal: controller.signal})
            .then(({data}) => {
                setStatus(data);
                setLoadFailed(false);
            })
            .catch((error) => {
                if (axios.isCancel(error)) return;
                console.error("Failed to load the onboarding status", error);
                setLoadFailed(true);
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

    // Marks the welcome setup as done (finished or skipped). Returns true when the server saved it.
    const completeWelcome = useCallback(async () => {
        try {
            const {data} = await axiosConfig.post(API_ENDPOINTS.ONBOARDING_WELCOME_COMPLETE);
            setStatus(data);
            return true;
        } catch (error) {
            console.error("Failed to finish the welcome setup", error);
            toast.error(getErrorMessage(error, "Could not finish the setup. Please try again."));
            return false;
        }
    }, []);

    const visible = Boolean(status) && !status.dismissed && !isComplete(status);
    const needsWelcome = Boolean(status) && !status.welcomeCompleted;

    return {status, loadFailed, visible, needsWelcome, reload, dismiss, completeWelcome};
};

export default useOnboarding;