import {Link} from "react-router-dom";
import {ArrowDownRight, ArrowUpRight, CheckCircle2} from "lucide-react";
import {Card, CardHeader} from "./Card.jsx";
import IconTile from "./IconTile.jsx";
import {BudgetProgress} from "./BudgetCard.jsx";
import {LEVEL_STYLES} from "../util/budget.js";
import {formatCurrency} from "../util/util.js";

const LINK_CLASS = "text-sm font-medium text-blue-600 transition-colors duration-200 hover:text-blue-700";

const CardSkeleton = () => (
    <div className="mt-5 animate-pulse space-y-3" aria-hidden="true">
        <div className="h-8 w-28 rounded bg-gray-100"/>
        <div className="h-2 rounded-full bg-gray-100"/>
        <div className="h-3 w-2/3 rounded bg-gray-100"/>
    </div>
);

// 20% is the usual rule of thumb for a healthy savings rate
const rateStyle = (rate) => {
    if (rate >= 20) return {text: "text-emerald-600", bar: "bg-emerald-500", note: "A healthy savings rate."};
    if (rate >= 0) return {text: "text-amber-600", bar: "bg-amber-500", note: "Aim for 20% or more."};
    return {text: "text-red-600", bar: "bg-red-500", note: "You are spending more than you earn."};
};

// Percent change of an expense: going up is bad (red), going down is good (green)
const ExpenseChange = ({value, suffix}) => {
    if (value === null || value === undefined) return null;

    const up = value > 0;
    const Icon = up ? ArrowUpRight : ArrowDownRight;

    return (
        <p className={`mt-2 inline-flex items-center gap-1 text-xs font-medium ${up ? "text-red-600" : "text-emerald-600"}`}>
            <Icon size={14}/>
            {Math.abs(value).toFixed(0)}% {up ? "more" : "less"} {suffix}
        </p>
    );
};

export const SavingsRateCard = ({insights}) => {
    const rate = insights?.savingsRate;
    const previous = insights?.previousSavingsRate;
    const style = typeof rate === "number" ? rateStyle(rate) : null;

    return (
        <Card>
            <CardHeader title="Savings rate" subtitle="Share of this month's income you keep"/>

            {!insights ? (
                <CardSkeleton/>
            ) : style === null ? (
                <p className="mt-5 text-sm text-gray-500">Add your income to see how much of it you save.</p>
            ) : (
                <div className="mt-5">
                    <p className={`text-3xl font-semibold tabular-nums ${style.text}`}>{Math.round(rate)}%</p>

                    <div
                        className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100"
                        role="progressbar"
                        aria-label="Savings rate"
                        aria-valuenow={Math.round(Math.min(Math.max(rate, 0), 100))}
                        aria-valuemin={0}
                        aria-valuemax={100}
                    >
                        <div className={`h-full rounded-full ${style.bar}`} style={{width: `${Math.min(Math.max(rate, 0), 100)}%`}}/>
                    </div>

                    <p className="mt-3 text-xs text-gray-500">
                        {style.note}
                        {typeof previous === "number" && ` Last month: ${Math.round(previous)}%.`}
                    </p>
                </div>
            )}
        </Card>
    );
};

export const TopCategoryCard = ({insights}) => {
    const top = insights?.topCategory;

    return (
        <Card>
            <CardHeader title="Top spending" subtitle="Where most of your money went this month"/>

            {!insights ? (
                <CardSkeleton/>
            ) : !top ? (
                <p className="mt-5 text-sm text-gray-500">No expenses recorded this month.</p>
            ) : (
                <div className="mt-5">
                    <div className="group flex items-center gap-3">
                        <IconTile icon={top.icon}/>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-gray-900" title={top.name}>{top.name}</p>
                            <p className="text-xs text-gray-500">{Math.round(Number(top.sharePercent))}% of your spending</p>
                        </div>
                    </div>

                    <p className="mt-4 text-2xl font-semibold tabular-nums text-gray-900">{formatCurrency(top.amount)}</p>

                    {top.changePercent === null ? (
                        <p className="mt-2 text-xs text-gray-500">Nothing spent here in the same days last month.</p>
                    ) : (
                        <ExpenseChange value={top.changePercent} suffix="than the same days last month"/>
                    )}
                </div>
            )}
        </Card>
    );
};

const OutlookRow = ({label, value, tone = "text-gray-900"}) => (
    <div className="flex items-center justify-between gap-3 text-sm">
        <dt className="text-gray-600">{label}</dt>
        <dd className={`font-medium tabular-nums ${tone}`}>{value}</dd>
    </div>
);

// What the active recurring rules still add or take for the rest of the month
export const OutlookCard = ({insights}) => {
    const upcoming = insights?.upcoming;
    const none = upcoming && upcoming.incomeCount === 0 && upcoming.expenseCount === 0;
    const daysLeft = insights ? insights.daysInMonth - insights.dayOfMonth : 0;

    return (
        <Card>
            <CardHeader
                title="Rest of this month"
                subtitle={insights ? `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left` : "Recurring items still to come"}
            />

            {!insights ? (
                <CardSkeleton/>
            ) : none ? (
                <div className="mt-5">
                    <p className="text-sm text-gray-500">No recurring income or expenses are due for the rest of this month.</p>
                    <Link to="/recurring" className={`mt-3 inline-block ${LINK_CLASS}`}>
                        Manage recurring
                    </Link>
                </div>
            ) : (
                <>
                    <dl className="mt-5 space-y-2.5">
                        <OutlookRow
                            label={`Recurring income (${upcoming.incomeCount})`}
                            value={`+${formatCurrency(upcoming.incomeAmount)}`}
                            tone="text-emerald-600"
                        />
                        <OutlookRow
                            label={`Recurring expenses (${upcoming.expenseCount})`}
                            value={`-${formatCurrency(upcoming.expenseAmount)}`}
                            tone="text-red-600"
                        />
                        <div className="border-t border-gray-100 pt-2.5">
                            <OutlookRow
                                label="Net by month end"
                                value={formatCurrency(upcoming.projectedNet)}
                                tone={Number(upcoming.projectedNet) >= 0 ? "text-emerald-600" : "text-red-600"}
                            />
                        </div>
                    </dl>
                    <p className="mt-3 text-xs text-gray-500">Only your recurring rules are counted, not one-off spending.</p>
                </>
            )}
        </Card>
    );
};

const alertBadge = (alert) =>
    alert.level === "OK" ? {badge: LEVEL_STYLES.WARNING.badge, label: "May exceed"} : LEVEL_STYLES[alert.level];

// Budgets that are near or over the limit, or that upcoming recurring expenses would push over it
export const BudgetWatchCard = ({insights}) => {
    const alerts = insights?.budgetAlerts ?? [];
    const count = insights?.budgetCount ?? 0;

    return (
        <Card>
            <CardHeader
                title="Budgets to watch"
                subtitle="Closest to the limit first"
                action={
                    <Link to="/budgets" className={LINK_CLASS}>
                        View all
                    </Link>
                }
            />

            {!insights ? (
                <CardSkeleton/>
            ) : count === 0 ? (
                <div className="mt-5">
                    <p className="text-sm text-gray-500">Set a monthly limit for a category and FinTrack warns you here.</p>
                    <Link to="/budgets" className={`mt-3 inline-block ${LINK_CLASS}`}>
                        Set a budget
                    </Link>
                </div>
            ) : alerts.length === 0 ? (
                <p className="mt-5 flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle2 size={18} className="shrink-0 text-emerald-600"/>
                    All {count} {count === 1 ? "budget is" : "budgets are"} on track.
                </p>
            ) : (
                <ul className="mt-4 space-y-4">
                    {alerts.map((alert) => {
                        const badge = alertBadge(alert);

                        return (
                            <li key={alert.categoryId} className="group">
                                <div className="flex items-center gap-3">
                                    <IconTile icon={alert.categoryIcon}/>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="truncate text-sm font-medium text-gray-900" title={alert.categoryName}>
                                                {alert.categoryName}
                                            </p>
                                            <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${badge.badge}`}>
                                                {badge.label}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 truncate text-xs tabular-nums text-gray-500">
                                            {formatCurrency(alert.spent)} of {formatCurrency(alert.amountLimit)}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-2">
                                    <BudgetProgress
                                        percent={Number(alert.percentUsed)}
                                        level={alert.level}
                                        label={`${alert.categoryName} budget used`}
                                    />
                                </div>

                                {alert.willExceed && (
                                    <p className="mt-1.5 text-xs text-amber-700">
                                        {formatCurrency(alert.upcomingRecurring)} of recurring spending is still due and would
                                        reach the limit.
                                    </p>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </Card>
    );
};