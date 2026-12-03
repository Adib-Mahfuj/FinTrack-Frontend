import {Pencil, Trash2} from "lucide-react";
import IconTile from "./IconTile.jsx";
import {LEVEL_STYLES} from "../util/budget.js";
import {formatCurrency} from "../util/util.js";

// Thin progress bar; the fill is capped at 100% even when the budget is exceeded
export const BudgetProgress = ({percent, level, label}) => {
    const width = Math.min(Math.max(percent, 0), 100);

    return (
        <div
            className="h-2 overflow-hidden rounded-full bg-gray-100"
            role="progressbar"
            aria-label={label}
            aria-valuenow={Math.round(width)}
            aria-valuemin={0}
            aria-valuemax={100}
        >
            <div
                className={`h-full rounded-full transition-all duration-500 ${(LEVEL_STYLES[level] ?? LEVEL_STYLES.OK).bar}`}
                style={{width: `${width}%`}}
            />
        </div>
    );
};

const statusText = (budget) => {
    const remaining = Number(budget.remaining);

    if (budget.level !== "EXCEEDED") return `${formatCurrency(remaining)} left`;
    return remaining === 0 ? "Limit reached" : `Over by ${formatCurrency(Math.abs(remaining))}`;
};

// One budget row: category, spent of limit, progress and status
const BudgetCard = ({budget, onEdit, onDelete}) => {
    const style = LEVEL_STYLES[budget.level] ?? LEVEL_STYLES.OK;
    const percent = Number(budget.percentUsed);

    return (
        <li className="group px-4 py-4 transition-colors duration-200 hover:bg-blue-50/60 sm:px-5">
            <div className="flex items-center gap-3">
                <IconTile icon={budget.categoryIcon}/>

                <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                        <p className="truncate text-sm font-medium text-gray-900" title={budget.categoryName}>
                            {budget.categoryName}
                        </p>
                        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${style.badge}`}>
                            {style.label}
                        </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs tabular-nums text-gray-500">
                        {formatCurrency(budget.spent)} of {formatCurrency(budget.amountLimit)}
                    </p>
                </div>

                {/* Revealed on hover, keyboard focus and touch devices */}
                <div className="flex items-center gap-1 opacity-0 transition-opacity duration-200 focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                    <button
                        type="button"
                        onClick={() => onEdit(budget)}
                        aria-label={`Edit ${budget.categoryName} budget`}
                        className="cursor-pointer rounded-lg p-2 text-slate-400 transition-colors duration-200 hover:bg-blue-100 hover:text-blue-600
                                   focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                        <Pencil size={16}/>
                    </button>
                    <button
                        type="button"
                        onClick={() => onDelete(budget)}
                        aria-label={`Delete ${budget.categoryName} budget`}
                        className="cursor-pointer rounded-lg p-2 text-slate-400 transition-colors duration-200 hover:bg-red-50 hover:text-red-600
                                   focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500">
                        <Trash2 size={16}/>
                    </button>
                </div>
            </div>

            <div className="mt-3">
                <BudgetProgress percent={percent} level={budget.level} label={`${budget.categoryName} budget used`}/>
                <div className="mt-1.5 flex justify-between text-xs tabular-nums text-gray-500">
                    <span>{Math.floor(percent)}% used</span>
                    <span>{statusText(budget)}</span>
                </div>
            </div>
        </li>
    );
};

export default BudgetCard;