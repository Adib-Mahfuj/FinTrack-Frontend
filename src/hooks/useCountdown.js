import {useCallback, useEffect, useState} from "react";

// 125 -> "2:05"
export const formatCountdown = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
};

// Counts down from a number of seconds. Returns [secondsLeft, start]; secondsLeft is 0 when idle.
const useCountdown = () => {
    const [endsAt, setEndsAt] = useState(0);
    const [now, setNow] = useState(() => Date.now());

    const active = endsAt > now;

    // The timer only runs while a countdown is active
    useEffect(() => {
        if (!active) return undefined;

        const id = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(id);
    }, [active]);

    const start = useCallback((seconds) => {
        const current = Date.now();
        setNow(current);
        setEndsAt(current + seconds * 1000);
    }, []);

    const secondsLeft = active ? Math.ceil((endsAt - now) / 1000) : 0;

    return [secondsLeft, start];
};

export default useCountdown;