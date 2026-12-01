import Dashboard from "../components/Dashboard.jsx";
import TransactionInfoCard from "../components/TransactionInfoCard.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Button from "../components/Button.jsx";
import Pagination from "../components/Pagination.jsx";
import {Card} from "../components/Card.jsx";
import {useUser} from "../hooks/useUser.jsx";
import {useEffect, useRef, useState} from "react";
import {useSearchParams} from "react-router-dom";
import axios from "axios";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {addThousandsSeparator} from "../util/util.js";
import {categoryLabel} from "../util/summary.js";
import {PAGE_SIZE, toPageData} from "../util/transactionApi.js";
import moment from "moment";
import {
    AlertCircle,
    Inbox,
    LoaderCircle,
    RefreshCw,
    RotateCcw,
    Search,
    SearchX,
    X,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Constants                                                            */
/* ------------------------------------------------------------------ */

const DATE_FORMAT = "YYYY-MM-DD";
const DEBOUNCE_MS = 400;
const TYPES = ["income", "expense"];

// value = "<sortField>-<sortOrder>", split before sending to the backend
const SORT_OPTIONS = [
    {value: "date-desc", label: "Newest first"},
    {value: "date-asc", label: "Oldest first"},
    {value: "amount-desc", label: "Amount: high to low"},
    {value: "amount-asc", label: "Amount: low to high"},
    {value: "name-asc", label: "Name: A to Z"},
    {value: "name-desc", label: "Name: Z to A"},
];

const DEFAULT_FILTERS = {
    type: "income",
    startDate: "",
    endDate: "",
    sort: "date-desc",
};

// Field styles match the shared Input component
const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 " +
    "outline-none transition placeholder:text-gray-400 " +
    "focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

const invalidInputClass = "border-red-400 focus:border-red-500 focus:ring-red-500/20";

const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

const isValidDate = (value) => Boolean(value) && moment(value, DATE_FORMAT, true).isValid();

const formatDate = (value) => moment(value, DATE_FORMAT).format("DD MMM YYYY");

const readKeyword = (params) => (params.get("q") || "").trim().slice(0, 100);

// 1-based page from the URL; anything that is not a positive whole number means page 1
const readPage = (params) => {
    const value = Number(params.get("page"));
    return Number.isInteger(value) && value > 0 ? value : 1;
};

// Reads and validates filters from the URL so a bad/handmade URL can never break the page
const readFiltersFromUrl = (params) => {
    const type = params.get("type");
    const sort = params.get("sort");
    let startDate = isValidDate(params.get("from")) ? params.get("from") : "";
    let endDate = isValidDate(params.get("to")) ? params.get("to") : "";

    if (startDate && endDate && startDate > endDate) {
        startDate = "";
        endDate = "";
    }

    return {
        type: TYPES.includes(type) ? type : DEFAULT_FILTERS.type,
        startDate,
        endDate,
        sort: SORT_OPTIONS.some((o) => o.value === sort) ? sort : DEFAULT_FILTERS.sort,
    };
};

const getPresets = () => {
    const now = moment();
    const fmt = (m) => m.format(DATE_FORMAT);
    const lastMonth = now.clone().subtract(1, "month");

    return [
        {key: "all", label: "All time", start: "", end: ""},
        {key: "month", label: "This month", start: fmt(now.clone().startOf("month")), end: fmt(now)},
        {
            key: "lastMonth",
            label: "Last month",
            start: fmt(lastMonth.clone().startOf("month")),
            end: fmt(lastMonth.clone().endOf("month")),
        },
        {key: "30d", label: "Last 30 days", start: fmt(now.clone().subtract(29, "days")), end: fmt(now)},
        {key: "year", label: "This year", start: fmt(now.clone().startOf("year")), end: fmt(now)},
    ];
};

/* ------------------------------------------------------------------ */
/* Small presentational components                                      */
/* ------------------------------------------------------------------ */

const FilterChip = ({label, onRemove}) => (
    <span className="inline-flex items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
        {label}
        <button
            type="button"
            onClick={onRemove}
            className="-mr-1 rounded p-0.5 text-blue-400 transition hover:bg-blue-100 hover:text-blue-700 cursor-pointer"
            aria-label={`Remove filter ${label}`}
        >
            <X size={12}/>
        </button>
    </span>
);

const ResultsSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2" aria-hidden="true">
        {[...Array(6)].map((_, i) => (
            <div key={i} className="mt-2 flex animate-pulse items-center gap-4 p-3">
                <div className="h-12 w-12 rounded-lg bg-gray-100"/>
                <div className="flex-1 space-y-2">
                    <div className="h-3 w-1/3 rounded bg-gray-100"/>
                    <div className="h-3 w-1/5 rounded bg-gray-100"/>
                </div>
                <div className="h-8 w-24 rounded-md bg-gray-100"/>
            </div>
        ))}
    </div>
);

const StateMessage = ({icon: Icon, tone = "gray", title, description, children}) => {
    const toneClass = tone === "red" ? "bg-red-50 text-red-500" : "bg-gray-100 text-gray-400";
    return (
        <div className="flex flex-col items-center justify-center py-14 text-center">
            <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-lg ${toneClass}`}>
                <Icon size={22}/>
            </div>
            <p className="text-base font-semibold text-gray-900">{title}</p>
            <p className="mt-1 max-w-sm text-sm text-gray-500">{description}</p>
            {children}
        </div>
    );
};

/* ------------------------------------------------------------------ */
/* Page                                                                 */
/* ------------------------------------------------------------------ */

const Filter = () => {
    useUser();

    const [searchParams, setSearchParams] = useSearchParams();

    // Filters (initialised from the URL)
    const [filters, setFilters] = useState(() => readFiltersFromUrl(searchParams));
    const [keyword, setKeyword] = useState(() => readKeyword(searchParams)); // what the user types
    const [debouncedKeyword, setDebouncedKeyword] = useState(() => readKeyword(searchParams)); // what is sent

    // Data
    const [transactions, setTransactions] = useState([]); // rows of the current page only
    const [pageInfo, setPageInfo] = useState({totalElements: 0, totalPages: 0, totalAmount: 0}); // whole result set
    const [resultType, setResultType] = useState(filters.type); // type of the data currently on screen
    const [loading, setLoading] = useState(false);
    const [initialLoad, setInitialLoad] = useState(true);
    const [error, setError] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const [page, setPage] = useState(() => readPage(searchParams)); // 1-based

    const resultsRef = useRef(null);

    const today = moment().format(DATE_FORMAT); // local date, not UTC

    // Any filter or sort change starts again from the first page
    const updateFilter = (patch) => {
        setFilters((prev) => ({...prev, ...patch}));
        setPage(1);
    };

    const rangeInvalid = Boolean(filters.startDate && filters.endDate && filters.startDate > filters.endDate);
    const hasActiveFilters = Boolean(filters.startDate || filters.endDate || debouncedKeyword);

    const presets = getPresets();
    const activePreset = presets.find(
        (p) => p.start === filters.startDate && p.end === filters.endDate
    )?.key;

    /* ---------- Debounce the search keyword ---------- */
    useEffect(() => {
        const timer = setTimeout(() => {
            const next = keyword.trim();
            if (next === debouncedKeyword) return;
            setDebouncedKeyword(next);
            setPage(1); // a new search starts from the first page
        }, DEBOUNCE_MS);
        return () => clearTimeout(timer);
    }, [keyword, debouncedKeyword]);

    /* ---------- Mirror filters into the URL (only non-default values) ---------- */
    useEffect(() => {
        const params = new URLSearchParams();
        if (filters.type !== DEFAULT_FILTERS.type) params.set("type", filters.type);
        if (filters.startDate) params.set("from", filters.startDate);
        if (filters.endDate) params.set("to", filters.endDate);
        if (filters.sort !== DEFAULT_FILTERS.sort) params.set("sort", filters.sort);
        if (debouncedKeyword) params.set("q", debouncedKeyword);
        if (page > 1) params.set("page", String(page));

        if (params.toString() !== searchParams.toString()) {
            setSearchParams(params, {replace: true});
        }
    }, [filters, debouncedKeyword, page, searchParams, setSearchParams]);

    /* ---------- Fetch whenever a filter changes ---------- */
    useEffect(() => {
        if (rangeInvalid) {
            setLoading(false); // an earlier request may have just been cancelled
            return;
        }

        const controller = new AbortController();
        const [sortField, sortOrder] = filters.sort.split("-");
        let steppingBack = false;

        const fetchTransactions = async () => {
            setLoading(true);
            setError(false);
            try {
                const response = await axiosConfig.post(
                    API_ENDPOINTS.APPLY_FILTERS,
                    {
                        type: filters.type,
                        startDate: filters.startDate || null, // "" would fail LocalDate parsing
                        endDate: filters.endDate || null,
                        keyword: debouncedKeyword,
                        sortField,
                        sortOrder,
                        page: page - 1, // the API is 0-based
                        size: PAGE_SIZE,
                    },
                    {signal: controller.signal}
                );
                if (response.status === 200) {
                    const data = toPageData(response.data);

                    // Rows were removed and this page no longer exists: go to the last one instead
                    if (data.content.length === 0 && data.totalPages > 0 && page > data.totalPages) {
                        steppingBack = true;
                        setPage(data.totalPages);
                        return;
                    }

                    setTransactions(data.content);
                    setPageInfo({
                        totalElements: data.totalElements,
                        totalPages: data.totalPages,
                        totalAmount: data.totalAmount,
                    });
                    setResultType(filters.type);
                }
            } catch (err) {
                if (axios.isCancel(err)) return; // a newer request replaced this one
                console.error("Failed to filter transactions", err);
                setError(true);
            } finally {
                if (!controller.signal.aborted && !steppingBack) {
                    setLoading(false);
                    setInitialLoad(false);
                }
            }
        };

        fetchTransactions();

        return () => controller.abort();
    }, [
        filters.type,
        filters.startDate,
        filters.endDate,
        filters.sort,
        debouncedKeyword,
        page,
        rangeInvalid,
        reloadKey,
    ]);

    /* ---------- Actions ---------- */
    const clearKeyword = () => {
        setKeyword("");
        setDebouncedKeyword("");
        setPage(1);
    };

    const clearDates = () => updateFilter({startDate: "", endDate: ""});

    // Clears only the narrowing filters. Type and sort are view settings, so they stay.
    const clearAll = () => {
        clearKeyword();
        clearDates();
    };

    const handlePageChange = (next) => {
        setPage(next);
        resultsRef.current?.scrollIntoView({behavior: "smooth", block: "start"});
    };

    /* ---------- Derived data ---------- */
    const dateChipLabel = () => {
        if (filters.startDate && filters.endDate) {
            return `${formatDate(filters.startDate)} – ${formatDate(filters.endDate)}`;
        }
        if (filters.startDate) return `From ${formatDate(filters.startDate)}`;
        return `Until ${formatDate(filters.endDate)}`;
    };

    const chips = [
        (filters.startDate || filters.endDate) && {
            key: "date",
            label: dateChipLabel(),
            onRemove: clearDates,
        },
        debouncedKeyword && {
            key: "keyword",
            label: `“${debouncedKeyword}”`,
            onRemove: clearKeyword,
        },
    ].filter(Boolean);

    const isIncome = resultType === "income";
    const showSkeleton = initialLoad || (loading && transactions.length === 0);
    const showSummary = !initialLoad && !error;

    return (
        <Dashboard activeMenu="Filter">
            <div className="my-5 mx-auto">
                <PageHeader
                    title="Filter"
                    subtitle="Search and filter your income and expenses by name, date range or type."
                />

                <div className="grid grid-cols-1 gap-6">

                    {/* ---------- Filter card ---------- */}
                    <Card>
                        {/* Search */}
                        <div className="mb-4">
                            <label className={labelClass} htmlFor="keyword">Search</label>
                            <div className="relative">
                                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                                <input
                                    id="keyword"
                                    type="text"
                                    value={keyword}
                                    maxLength={100}
                                    onChange={(e) => setKeyword(e.target.value)}
                                    onKeyDown={(e) => e.key === "Escape" && clearKeyword()}
                                    placeholder="Search by name..."
                                    className={`${inputClass} pl-9 pr-9`}
                                />
                                {keyword && (
                                    <button
                                        type="button"
                                        onClick={clearKeyword}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 cursor-pointer"
                                        aria-label="Clear search"
                                    >
                                        <X size={14}/>
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {/* Type toggle */}
                            <div>
                                <span className={labelClass}>Type</span>
                                <div role="group" aria-label="Transaction type" className="flex rounded-lg bg-gray-100 p-1">
                                    {TYPES.map((t) => (
                                        <button
                                            key={t}
                                            type="button"
                                            aria-pressed={filters.type === t}
                                            onClick={() => updateFilter({type: t})}
                                            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium capitalize transition cursor-pointer ${
                                                filters.type === t
                                                    ? "bg-white text-gray-900 shadow-sm"
                                                    : "text-gray-500 hover:text-gray-700"
                                            }`}
                                        >
                                            {t}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className={labelClass} htmlFor="startDate">Start Date</label>
                                <input
                                    id="startDate"
                                    type="date"
                                    value={filters.startDate}
                                    max={filters.endDate || today}
                                    aria-invalid={rangeInvalid}
                                    onChange={(e) => updateFilter({startDate: e.target.value})}
                                    className={`${inputClass} ${rangeInvalid ? invalidInputClass : ""}`}
                                />
                            </div>

                            <div>
                                <label className={labelClass} htmlFor="endDate">End Date</label>
                                <input
                                    id="endDate"
                                    type="date"
                                    value={filters.endDate}
                                    min={filters.startDate || undefined}
                                    max={today}
                                    aria-invalid={rangeInvalid}
                                    onChange={(e) => updateFilter({endDate: e.target.value})}
                                    className={`${inputClass} ${rangeInvalid ? invalidInputClass : ""}`}
                                />
                            </div>

                            <div>
                                <label className={labelClass} htmlFor="sort">Sort By</label>
                                <select
                                    id="sort"
                                    value={filters.sort}
                                    onChange={(e) => updateFilter({sort: e.target.value})}
                                    className={inputClass}
                                >
                                    {SORT_OPTIONS.map((o) => (
                                        <option key={o.value} value={o.value}>{o.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Quick ranges */}
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                            <span className="mr-1 text-sm font-medium text-gray-700">Quick range</span>
                            {presets.map((p) => (
                                <button
                                    key={p.key}
                                    type="button"
                                    aria-pressed={activePreset === p.key}
                                    onClick={() => updateFilter({startDate: p.start, endDate: p.end})}
                                    className={`rounded-lg border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                                        activePreset === p.key
                                            ? "border-blue-200 bg-blue-50 text-blue-700"
                                            : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                                    }`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>

                        {rangeInvalid && (
                            <p className="mt-3 text-sm text-red-600" role="alert">
                                Start date cannot be after end date.
                            </p>
                        )}
                    </Card>

                    {/* ---------- Results card ---------- */}
                    <div ref={resultsRef} className="scroll-mt-6">
                        <Card>
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-3">
                                    <h3 className="text-lg font-semibold text-gray-900">Results</h3>

                                    {showSummary && (
                                        <span
                                            aria-live="polite"
                                            className="rounded-md bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600"
                                        >
                                            {pageInfo.totalElements} {pageInfo.totalElements === 1 ? "transaction" : "transactions"}
                                        </span>
                                    )}

                                    {loading && !initialLoad && (
                                        <LoaderCircle
                                            className="h-4 w-4 animate-spin text-gray-400"
                                            aria-label="Updating results"
                                        />
                                    )}
                                </div>

                                {showSummary && pageInfo.totalElements > 0 && (
                                    <div
                                        className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-semibold ${
                                            isIncome ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                                        }`}
                                    >
                                        <span className="font-medium text-gray-500">Total</span>
                                        <span>BDT {addThousandsSeparator(pageInfo.totalAmount)}</span>
                                    </div>
                                )}
                            </div>

                            {/* Active filter chips + Clear all */}
                            {chips.length > 0 && (
                                <div className="mt-4 flex flex-wrap items-center gap-2">
                                    {chips.map((chip) => (
                                        <FilterChip key={chip.key} label={chip.label} onRemove={chip.onRemove}/>
                                    ))}

                                    <button
                                        type="button"
                                        onClick={clearAll}
                                        className="group ml-1 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-gray-500 underline-offset-2 transition hover:bg-gray-100 hover:text-gray-900 hover:underline focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer"
                                    >
                                        <RotateCcw
                                            size={12}
                                            className="transition-transform duration-300 group-hover:-rotate-180"
                                        />
                                        Clear all
                                    </button>
                                </div>
                            )}

                            <div className="mt-2" aria-busy={loading}>
                                {showSkeleton ? (
                                    <ResultsSkeleton/>
                                ) : error ? (
                                    <StateMessage
                                        icon={AlertCircle}
                                        tone="red"
                                        title="Could not load transactions"
                                        description="Check your connection and try again."
                                    >
                                        <Button
                                            variant="secondary"
                                            icon={RefreshCw}
                                            className="mt-4"
                                            onClick={() => setReloadKey((k) => k + 1)}
                                        >
                                            Try again
                                        </Button>
                                    </StateMessage>
                                ) : transactions.length === 0 ? (
                                    hasActiveFilters ? (
                                        <StateMessage
                                            icon={SearchX}
                                            title="No matching transactions"
                                            description="Try a different date range or keyword."
                                        >
                                            <Button variant="secondary" icon={RotateCcw} className="mt-4" onClick={clearAll}>
                                                Clear filters
                                            </Button>
                                        </StateMessage>
                                    ) : (
                                        <StateMessage
                                            icon={Inbox}
                                            title={`No ${resultType} yet`}
                                            description={`Your ${resultType} transactions will appear here once you add them.`}
                                        />
                                    )
                                ) : (
                                    <>
                                        <div
                                            className={`grid grid-cols-1 md:grid-cols-2 transition-opacity duration-200 ${
                                                loading ? "opacity-50" : "opacity-100"
                                            }`}
                                        >
                                            {transactions.map((t) => (
                                                <TransactionInfoCard
                                                    key={`${resultType}-${t.id}`}
                                                    title={t.name}
                                                    icon={t.icon}
                                                    category={categoryLabel(t)}
                                                    date={moment(t.date).format("DD-MM-YYYY")}
                                                    amount={t.amount}
                                                    type={resultType}
                                                    hideDeleteBtn
                                                />
                                            ))}
                                        </div>

                                        {pageInfo.totalPages > 1 && (
                                            <Pagination
                                                page={page}
                                                totalPages={pageInfo.totalPages}
                                                total={pageInfo.totalElements}
                                                onChange={handlePageChange}
                                                disabled={loading}
                                            />
                                        )}
                                    </>
                                )}
                            </div>
                        </Card>
                    </div>

                </div>
            </div>
        </Dashboard>
    );
};

export default Filter;