import {Link} from "react-router-dom";
import {CalendarClock, CheckCircle2, PiggyBank} from "lucide-react";
import {Card, CardHeader} from "./Card.jsx";
import IconTile from "./IconTile.jsx";
import {BudgetProgress} from "./BudgetCard.jsx";
import {LEVEL_STYLES} from "../util/budget.js";
import {formatCurrency} from "../util/util.js";

const LINK_CLASS = "text-sm font-medium text-blue-600 transition-colors duration-200 hover:text-blue-700";
const MAX_ALERTS = 3;

const CardSkeleton = () => (
    <div className="mt-5 animate-pulse space-y-3" aria-hidden="true">
        <div className="h-8 w-28 rounded bg-gray-100"/>
        <div className="h-2 rounded-full bg-gray-100"/>
        <div className="h-3 w-2/3 rounded bg-gray-100"/>
    </div>
);

// Centered message that fills the free space when the card is stretched to the height of its row
const EmptyState = ({icon: Icon, tone = "bg-blue-50 text-blue-600", text, to, cta}) => (
    <div className="mt-5 flex flex-1 flex-col items-center justify-center py-4 text-center">
        <span className={`flex h-10 w-10 items-center justify-center rounded-full ${tone}`}>
            <Icon size={20}/>
        </span>
        <p className="mt-3 max-w-[16rem] text-sm text-gray-500">{text}</p>
        {to && (
            <Link to={to} className={`mt-2 ${LINK_CLASS}`}>
                {cta}
            </Link>
        )}
    </div>
);

const OutlookRow = ({label, value, tone = "text-gray-900"}) => (
    <div className="flex items-center justify-between gap-3 text-sm">
        <dt className="text-gray-600">{label}</dt>
        <dd className={`font-medium tabular-nums ${tone}`}>{value}</dd>
    </div>
);

// What the active recurring rules still add or take for the rest of the month
export const OutlookCard = ({insights, className = ""}) => {
    const upcoming = insights?.upcoming;
    const none = Boolean(upcoming) && upcoming.incomeCount === 0 && upcoming.expenseCount === 0;
    const daysLeft = insights ? insights.daysInMonth - insights.dayOfMonth : 0;

    return (
        <Card className={`flex flex-col ${className}`}>
            <CardHeader
                title="Rest of this month"
                subtitle={insights ? `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left` : "Recurring items still to come"}
                action={
                    insights && !none ? (
                        <Link to="/recurring" className={LINK_CLASS}>
                            Manage
                        </Link>
                    ) : undefined
                }
            />

            {!insights ? (
                <CardSkeleton/>
            ) : none ? (
                <EmptyState
                    icon={CalendarClock}
                    text="No recurring income or expenses are due for the rest of this month."
                    to="/recurring"
                    cta="Add recurring"
                />
            ) : (
                <div>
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
                </div>
            )}
        </Card>
    );
};

const alertBadge = (alert) =>
    alert.level === "OK" ? {badge: LEVEL_STYLES.WARNING.badge, label: "May exceed"} : LEVEL_STYLES[alert.level];

// Budgets that are near or over the limit, or that upcoming recurring expenses would push over it
export const BudgetWatchCard = ({insights, className = ""}) => {
    const alerts = (insights?.budgetAlerts ?? []).slice(0, MAX_ALERTS);
    const count = insights?.budgetCount ?? 0;

    return (
        <Card className={`flex flex-col ${className}`}>
            <CardHeader
                title="Budgets to watch"
                subtitle="Closest to the limit first"
                action={
                    count > 0 ? (
                        <Link to="/budgets" className={LINK_CLASS}>
                            View all
                        </Link>
                    ) : undefined
                }
            />

            {!insights ? (
                <CardSkeleton/>
            ) : count === 0 ? (
                <EmptyState
                    icon={PiggyBank}
                    text="Set a monthly limit for a category and FinTrack warns you here."
                    to="/budgets"
                    cta="Set a budget"
                />
            ) : alerts.length === 0 ? (
                <EmptyState
                    icon={CheckCircle2}
                    tone="bg-emerald-50 text-emerald-600"
                    text={`All ${count} ${count === 1 ? "budget is" : "budgets are"} on track.`}
                />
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