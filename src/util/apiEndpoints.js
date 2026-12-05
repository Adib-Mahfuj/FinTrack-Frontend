/**
 * API Base URL Resolution:
 *
 * 1. VITE_API_BASE_URL:
 *    Explicit API URL from environment variables.
 *
 * 2. Development:
 *    Automatically uses the current hostname.
 *    Supports localhost, LAN and mobile testing.
 *
 * 3. Production:
 *    Requires VITE_API_BASE_URL to be configured.
 */

export const BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.DEV
        ? `http://${window.location.hostname}:8080/api/v1.0`
        : "");

const CLOUDINARY_CLOUD_NAME = "dzz52jay7";

export const API_ENDPOINTS = {
    LOGIN: "login",
    REGISTER: "register",

    FORGOT_PASSWORD: "/forgot-password",
    RESET_PASSWORD: "/reset-password",

    // Public; wakes the server and the database on a free hosting plan
    WARMUP: "/warmup",

    GET_USER_INFO: "/profile",
    UPDATE_PROFILE: "/profile",
    CHANGE_PASSWORD: "/profile/password",
    EXPORT_DATA: "/profile/export",
    DELETE_ACCOUNT: "/profile/delete",

    // Currency, number format and first day of the week
    SETTINGS: "/settings",

    // Getting-started checklist: GET reads its state, POST hides it for good
    ONBOARDING: "/onboarding",
    ONBOARDING_DISMISS: "/onboarding/dismiss",
    // Called when the user finishes or skips the welcome setup
    ONBOARDING_WELCOME_COMPLETE: "/onboarding/welcome-complete",

    GET_ALL_CATEGORIES: "/categories",
    // Adds the missing starter categories; ?type=income|expense limits it to one type
    STARTER_CATEGORIES: "/categories/starter",
    ADD_CATEGORY: "/categories",
    UPDATE_CATEGORY: (categoryId) => `/categories/${categoryId}`,
    DELETE_CATEGORY: (categoryId) => `/categories/${categoryId}`,

    // Monthly budgets; every call answers with the refreshed overview
    BUDGETS: "/budgets",
    BUDGET: (budgetId) => `/budgets/${budgetId}`,

    // Recurring rules; every call answers with { rules, created }
    RECURRING: "/recurring-rules",
    RECURRING_RULE: (ruleId) => `/recurring-rules/${ruleId}`,
    RECURRING_PAUSE: (ruleId) => `/recurring-rules/${ruleId}/pause`,
    RECURRING_RESUME: (ruleId) => `/recurring-rules/${ruleId}/resume`,
    // Creates the transactions that are due; called once a day when the app opens
    RECURRING_CATCH_UP: "/recurring-rules/catch-up",

    GET_ALL_INCOMES: "/incomes",
    GET_ALL_EXPENSES: "/expenses",

    CATEGORY_BY_TYPE: (type) => `/categories/${type}`,

    ADD_INCOME: "/incomes",
    ADD_EXPENSE: "/expenses",

    DELETE_INCOME: (incomeId) => `/incomes/${incomeId}`,
    DELETE_EXPENSE: (expenseId) => `/expenses/${expenseId}`,

    INCOME_EXCEL_DOWNLOAD: "excel/download/income",
    EXPENSE_EXCEL_DOWNLOAD: "excel/download/expense",

    EMAIL_INCOME: "/email/income-excel",
    EMAIL_EXPENSE: "/email/expense-excel",

    APPLY_FILTERS: "/filter",
    APPLY_FILTERS_RANGE: "/filter/range",
    DASHBOARD_DATA: "/dashboard",

    UPLOAD_IMAGE: `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`
};