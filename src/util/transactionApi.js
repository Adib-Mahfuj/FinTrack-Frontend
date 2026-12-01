import moment from "moment";
import axiosConfig from "./axiosConfig.jsx";
import {API_ENDPOINTS} from "./apiEndpoints.js";
import {DATE_FORMAT} from "./summary.js";

// Rows per page in every paged list
export const PAGE_SIZE = 20;

// Start and end (YYYY-MM-DD) of the month that contains the given moment
export const getMonthRange = (month = moment()) => [
    month.clone().startOf("month").format(DATE_FORMAT),
    month.clone().endOf("month").format(DATE_FORMAT),
];

// Fetches every transaction of one type in a short range (the server allows at most 62 days).
// For monthly charts and summaries; long lists must use the paged endpoints instead.
export const fetchTransactionsInRange = async (type, startDate, endDate, signal) => {
    const response = await axiosConfig.post(
        API_ENDPOINTS.APPLY_FILTERS_RANGE,
        {type, startDate, endDate, keyword: "", sortField: "date", sortOrder: "desc"},
        {signal}
    );
    return Array.isArray(response.data) ? response.data : [];
};

// One page of a list endpoint. page is 1-based here and 0-based on the wire.
export const fetchTransactionPage = async (endpoint, page, signal) => {
    const response = await axiosConfig.get(endpoint, {params: {page: page - 1, size: PAGE_SIZE}, signal});
    return response.data;
};

// Safe shape for a page response: a missing or malformed field never breaks the UI
export const toPageData = (data) => ({
    content: Array.isArray(data?.content) ? data.content : [],
    totalElements: Number(data?.totalElements) || 0,
    totalPages: Number(data?.totalPages) || 0,
    totalAmount: Number(data?.totalAmount) || 0,
});