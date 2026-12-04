import moment from "moment";

export const FREQUENCY_OPTIONS = [
    {value: "WEEKLY", label: "Weekly"},
    {value: "MONTHLY", label: "Monthly"},
    {value: "YEARLY", label: "Yearly"},
];

export const frequencyLabel = (frequency) =>
    FREQUENCY_OPTIONS.find((option) => option.value === frequency)?.label ?? frequency;

// Badge colors and labels for the three statuses the API returns
export const STATUS_STYLES = {
    ACTIVE: {badge: "bg-emerald-50 text-emerald-700", label: "Active"},
    PAUSED: {badge: "bg-amber-50 text-amber-700", label: "Paused"},
    ENDED: {badge: "bg-gray-100 text-gray-600", label: "Ended"},
};

// Average months per period, so weekly, monthly and yearly rules can be added together
const MONTHS_PER_PERIOD = {WEEKLY: 12 / 52, MONTHLY: 1, YEARLY: 12};

export const monthlyEquivalent = (amount, frequency) =>
    Number(amount) / (MONTHS_PER_PERIOD[frequency] ?? 1);

// "5 Jan 2027 · tomorrow"; a date that is already due is waiting for the next catch-up, so it reads as today
export const describeNextRun = (isoDate) => {
    const target = moment(isoDate, "YYYY-MM-DD").startOf("day");
    const days = target.diff(moment().startOf("day"), "days");
    const date = target.format("D MMM YYYY");

    if (days <= 0) return `${date} · today`;
    if (days === 1) return `${date} · tomorrow`;
    if (days <= 30) return `${date} · in ${days} days`;
    return date;
};

export const formatDate = (isoDate) => moment(isoDate, "YYYY-MM-DD").format("D MMM YYYY");