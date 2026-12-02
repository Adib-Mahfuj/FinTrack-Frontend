import toast from "react-hot-toast";

const SLOW_AFTER_MS = 4000;
const TOAST_ID = "server-waking";
const MESSAGE =
    "Starting the server. This can take up to a minute because FinTrack runs on a free plan. Thanks for waiting.";

let pending = 0;
let timer = null;

const showNotice = () => {
    toast.loading(MESSAGE, {id: TOAST_ID, duration: Infinity});
};

export const trackRequestStart = () => {
    pending += 1;
    if (pending === 1) {
        timer = setTimeout(showNotice, SLOW_AFTER_MS);
    }
};

export const trackRequestEnd = () => {
    pending = Math.max(0, pending - 1);
    if (pending === 0) {
        clearTimeout(timer);
        timer = null;
        toast.dismiss(TOAST_ID);
    }
};