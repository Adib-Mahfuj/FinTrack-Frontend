import {useEffect, useState} from "react";
import toast from "react-hot-toast";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {getLocalDateString} from "../util/dateUtil.js";

// Survives page changes: the catch-up runs once per user and calendar day
let doneKey = null;

const keyFor = (userId) => `${userId}:${getLocalDateString()}`;

// Asks the server to create the recurring transactions that are due. Returns true when the page content
// may render: after the request finished, or failed (a failure must never keep the user out of the app).
export const useRecurringCatchUp = (userId) => {
    const [ready, setReady] = useState(() => Boolean(userId) && doneKey === keyFor(userId));

    useEffect(() => {
        if (!userId) {
            setReady(false);
            return;
        }

        const key = keyFor(userId);
        if (doneKey === key) {
            setReady(true);
            return;
        }

        let active = true;

        axiosConfig
            .post(API_ENDPOINTS.RECURRING_CATCH_UP)
            .then(({data}) => {
                const created = data?.created ?? 0;
                if (created > 0) {
                    toast.success(`${created} recurring ${created === 1 ? "transaction was" : "transactions were"} added`);
                }
            })
            .catch((error) => {
                console.error("Recurring catch-up failed", error);
            })
            .finally(() => {
                doneKey = key;
                if (active) setReady(true);
            });

        return () => {
            active = false;
        };
    }, [userId]);

    return ready;
};