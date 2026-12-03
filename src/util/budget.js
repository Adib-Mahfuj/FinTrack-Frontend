import moment from "moment";
import toast from "react-hot-toast";
import axiosConfig from "./axiosConfig.jsx";
import {API_ENDPOINTS} from "./apiEndpoints.js";
import {formatCurrency} from "./util.js";

// Keep in sync with WARNING_PERCENT in the backend (BudgetService): the warning starts at 80% of the limit
const WARNING_RATIO = 0.8;

// Colors and labels for the three levels the API returns
export const LEVEL_STYLES = {
    OK: {bar: "bg-blue-600", badge: "bg-emerald-50 text-emerald-700", label: "On track"},
    WARNING: {bar: "bg-amber-500", badge: "bg-amber-50 text-amber-700", label: "Near limit"},
    EXCEEDED: {bar: "bg-red-600", badge: "bg-red-50 text-red-700", label: "Over budget"},
};

// Called after an expense was added. Tells the user when this expense moved a monthly budget over
// 80% or 100%; it stays silent otherwise, so it never nags about a limit that was crossed earlier.
export const notifyBudgetStatus = async ({categoryId, amount, date}) => {
    // Only expenses of the current month count towards a monthly budget
    if (!date || !String(date).startsWith(moment().format("YYYY-MM"))) return;

    try {
        const {data} = await axiosConfig.get(API_ENDPOINTS.BUDGETS);
        const budget = data?.budgets?.find((item) => String(item.categoryId) === String(categoryId));
        if (!budget) return;

        const limit = Number(budget.amountLimit);
        const spentNow = Number(budget.spent);
        const spentBefore = spentNow - Number(amount);
        const name = budget.categoryName;

        if (spentBefore < limit && spentNow >= limit) {
            const over = spentNow - limit;
            toast.error(
                over > 0
                    ? `You went over your ${name} budget by ${formatCurrency(over)}`
                    : `You reached your ${name} budget`,
                {duration: 6000}
            );
        } else if (spentBefore < limit * WARNING_RATIO && spentNow >= limit * WARNING_RATIO) {
            toast(`You have used ${Math.floor(Number(budget.percentUsed))}% of your ${name} budget`, {
                icon: "⚠️",
                duration: 6000,
            });
        }
    } catch (error) {
        // The alert is a bonus: a failure here must never disturb adding the expense
        console.error("Budget check failed", error);
    }
};