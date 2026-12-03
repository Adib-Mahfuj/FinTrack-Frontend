import moment from "moment";

// Display preferences only: they change how amounts are shown, never the stored values.

export const CURRENCIES = [
    {code: "BDT", name: "Bangladeshi taka", symbol: "৳"},
    {code: "USD", name: "US dollar", symbol: "$"},
    {code: "EUR", name: "Euro", symbol: "€"},
    {code: "GBP", name: "British pound", symbol: "£"},
    {code: "INR", name: "Indian rupee", symbol: "₹"},
    {code: "AED", name: "UAE dirham", symbol: "AED"},
    {code: "SAR", name: "Saudi riyal", symbol: "SAR"},
    {code: "MYR", name: "Malaysian ringgit", symbol: "RM"},
    {code: "SGD", name: "Singapore dollar", symbol: "S$"},
    {code: "CAD", name: "Canadian dollar", symbol: "CA$"},
    {code: "AUD", name: "Australian dollar", symbol: "A$"},
];

export const CURRENCY_DISPLAYS = [
    {value: "CODE", label: "Currency code"},
    {value: "SYMBOL", label: "Currency symbol"},
];

export const NUMBER_FORMATS = [
    {value: "SOUTH_ASIAN", label: "South Asian", locale: "en-IN"},
    {value: "INTERNATIONAL", label: "International", locale: "en-US"},
];

// `day` follows moment: 0 = Sunday ... 6 = Saturday
export const WEEK_STARTS = [
    {value: "SATURDAY", label: "Saturday", day: 6},
    {value: "SUNDAY", label: "Sunday", day: 0},
    {value: "MONDAY", label: "Monday", day: 1},
];

export const DEFAULT_SETTINGS = {
    currencyCode: "BDT",
    currencyDisplay: "CODE",
    numberFormat: "SOUTH_ASIAN",
    weekStart: "SATURDAY",
};

const pick = (isValid, value, fallback) => (isValid(value) ? value : fallback);

// Any unknown value (old cache, newer server) falls back to the default
export const normalizeSettings = (raw) => ({
    currencyCode: pick((v) => CURRENCIES.some((c) => c.code === v), raw?.currencyCode, DEFAULT_SETTINGS.currencyCode),
    currencyDisplay: pick((v) => CURRENCY_DISPLAYS.some((o) => o.value === v), raw?.currencyDisplay, DEFAULT_SETTINGS.currencyDisplay),
    numberFormat: pick((v) => NUMBER_FORMATS.some((o) => o.value === v), raw?.numberFormat, DEFAULT_SETTINGS.numberFormat),
    weekStart: pick((v) => WEEK_STARTS.some((o) => o.value === v), raw?.weekStart, DEFAULT_SETTINGS.weekStart),
});

// ---------------------------------------------------------------- formatters
// Pure functions that take the settings explicitly (used by the live preview)

export const getCurrencyLabelWith = (settings) => {
    if (settings.currencyDisplay !== "SYMBOL") return settings.currencyCode;
    return CURRENCIES.find((c) => c.code === settings.currencyCode)?.symbol ?? settings.currencyCode;
};

// "৳1,000" and "S$1,000" attach to the number; "BDT 1,000" and "RM 1,000" keep a space
export const getCurrencyGapWith = (settings) => (/[^A-Za-z]$/.test(getCurrencyLabelWith(settings)) ? "" : " ");

export const formatNumberWith = (settings, value) => {
    const locale = NUMBER_FORMATS.find((o) => o.value === settings.numberFormat)?.locale ?? "en-IN";
    return Number(value).toLocaleString(locale);
};

// "BDT 1,00,000" (negative values: "-BDT 5,000")
export const formatMoneyWith = (settings, amount) => {
    const value = Number(amount) || 0;
    const sign = value < 0 ? "-" : "";
    return `${sign}${getCurrencyLabelWith(settings)}${getCurrencyGapWith(settings)}${formatNumberWith(settings, Math.abs(value))}`;
};

// --------------------------------------------------------------------- store
// One shared copy of the signed-in user's settings, so every formatter reads the same values

let current = DEFAULT_SETTINGS;
let version = 0;
const listeners = new Set();

// Makes moment's startOf("week") follow the chosen first day of the week
const applyWeekStart = (weekStart) => {
    const day = WEEK_STARTS.find((o) => o.value === weekStart)?.day ?? 6;
    // doy 6 keeps the English default for week-of-year numbering
    moment.updateLocale("en", {week: {dow: day, doy: 6}});
};

applyWeekStart(DEFAULT_SETTINGS.weekStart);

export const getSettings = () => current;
export const getSettingsVersion = () => version;

export const subscribeSettings = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

// Replaces the shared settings; listeners are only notified when something really changed
export const applySettings = (raw) => {
    const next = normalizeSettings(raw);
    if (Object.keys(next).every((key) => next[key] === current[key])) return;

    current = next;
    version += 1;
    applyWeekStart(next.weekStart);
    listeners.forEach((listener) => listener());
};

// Shortcuts that use the shared settings
export const formatMoney = (amount) => formatMoneyWith(current, amount);
export const formatNumber = (value) => formatNumberWith(current, value);
export const getCurrencyLabel = () => getCurrencyLabelWith(current);
export const getCurrencyGap = () => getCurrencyGapWith(current);