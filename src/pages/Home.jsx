import {useCallback, useMemo, useState} from "react";
import {Link, Navigate} from "react-router-dom";
import moment from "moment";
import {PiggyBank, Plus, RefreshCw, TrendingDown, TrendingUp, Wallet} from "lucide-react";
import Dashboard from "../components/Dashboard.jsx";
import {useUser} from "../hooks/useUser.jsx";
import useDashboardData from "../hooks/useDashboardData.js";
import useDashboardInsights from "../hooks/useDashboardInsights.js";
import useOnboarding from "../hooks/useOnboarding.js";
import {Card, CardHeader} from "../components/Card.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Button from "../components/Button.jsx";
import StatCard from "../components/StatCard.jsx";
import CashFlowChart from "../components/CashFlowChart.jsx";
import CategoryBreakdown from "../components/CategoryBreakdown.jsx";
import TrendChart from "../components/TrendChart.jsx";
import OnboardingChecklist from "../components/OnboardingChecklist.jsx";
import {BudgetWatchCard, OutlookCard, SavingsRateCard, TopCategoryCard} from "../components/InsightCards.jsx";
import TransactionInfoCard from "../components/TransactionInfoCard.jsx";
import AddTransactionModal from "../components/AddTransactionModal.jsx";
import {formatCurrency} from "../util/util.js";
import {
    buildCashFlowSeries,
    categoryLabel,
    getRecentTransactions,
    groupByCategory,
    summarize,
} from "../util/summary.js";

const FILTER_PATH = "/filter";

const ListSkeleton = () => (
    <div className="animate-pulse space-y-3 pt-2" aria-hidden="true">
        {[...Array(4)].map((_, index) => (
            <div key={index} className="flex items-center gap-4 p-3">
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

// Rendered inside the Dashboard shell, so it mounts only after the settings are loaded and the due
// recurring transactions are created. Its requests therefore always see the final data of the day.
const DashboardContent = () => {
    const {incomes, expenses, totals, loading, error, reload: reloadData} = useDashboardData();
    const {
        insights,
        loading: insightsLoading,
        error: insightsError,
        reload: reloadInsights,
    } = useDashboardInsights();
    const {
        status: onboarding,
        visible: showOnboarding,
        needsWelcome,
        reload: reloadOnboarding,
        dismiss: dismissOnboarding,
    } = useOnboarding();
    const [addType, setAddType] = useState(null); // "income" | "expense" | null
    const monthLabel = moment().format("MMMM YYYY");

    const closeAddModal = () => setAddType(null);

    // A saved transaction changes the lists, the insights and the checklist
    const reload = useCallback(() => {
        reloadData();
        reloadInsights();
        reloadOnboarding();
    }, [reloadData, reloadInsights, reloadOnboarding]);

    // This month's KPIs. The server numbers win; the lists are the fallback when the insights failed.
    // The changes compare with the same days of last month (null when last month has nothing to compare with).
    const stats = useMemo(() => {
        const income = insights ? Number(insights.income.current) : summarize(incomes).total;
        const expense = insights ? Number(insights.expense.current) : summarize(expenses).total;
        const net = income - expense;

        return {
            income,
            expense,
            net,
            savingsRate: income > 0 ? (net / income) * 100 : null,
            incomeChange: insights?.income.changePercent ?? null,
            expenseChange: insights?.expense.changePercent ?? null,
        };
    }, [incomes, expenses, insights]);

    const kpiLoading = loading || (insightsLoading && !insights);

    const cashFlow = useMemo(() => buildCashFlowSeries(incomes, expenses), [incomes, expenses]);
    const expenseBreakdown = useMemo(() => groupByCategory(expenses), [expenses]);
    const incomeBreakdown = useMemo(() => groupByCategory(incomes), [incomes]);
    const recent = useMemo(() => getRecentTransactions(incomes, expenses), [incomes, expenses]);

    // A new account starts with the welcome setup instead of an empty dashboard
    if (needsWelcome) return <Navigate to="/welcome" replace/>;

    return (
        <div className="my-5 mx-auto">
            <PageHeader
                title="Dashboard"
                subtitle={`Your financial overview for ${monthLabel}`}
                actions={
                    <>
                        <Button variant="secondary" icon={Plus} onClick={() => setAddType("income")}>
                            Add Income
                        </Button>
                        <Button icon={Plus} onClick={() => setAddType("expense")}>
                            Add Expense
                        </Button>
                    </>
                }
            />

            {error ? (
                <Card>
                    <div className="flex flex-col items-center py-12 text-center">
                        <h6 className="text-base font-semibold text-gray-900">Failed to load your dashboard</h6>
                        <p className="mt-1 mb-5 text-sm text-gray-500">Please check your connection and try again.</p>
                        <Button variant="secondary" icon={RefreshCw} onClick={reload}>
                            Try again
                        </Button>
                    </div>
                </Card>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {/* First-run checklist; hides itself once every step is done or the user dismisses it */}
                    {showOnboarding && (
                        <OnboardingChecklist
                            status={onboarding}
                            onDismiss={dismissOnboarding}
                            onAddIncome={() => setAddType("income")}
                            onAddExpense={() => setAddType("expense")}
                        />
                    )}

                    {/* KPI cards */}
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                        <StatCard
                            label="Total balance"
                            value={totals ? formatCurrency(totals.totalBalance) : "—"}
                            hint="All-time income minus expenses"
                            icon={Wallet}
                            tone="blue"
                            loading={loading}
                        />
                        <StatCard
                            label="Income"
                            value={formatCurrency(stats.income)}
                            hint="vs same days last month"
                            icon={TrendingUp}
                            tone="emerald"
                            trend={{value: stats.incomeChange, positiveIsGood: true}}
                            loading={kpiLoading}
                        />
                        <StatCard
                            label="Expenses"
                            value={formatCurrency(stats.expense)}
                            hint="vs same days last month"
                            icon={TrendingDown}
                            tone="red"
                            trend={{value: stats.expenseChange, positiveIsGood: false}}
                            loading={kpiLoading}
                        />
                        <StatCard
                            label="Net savings"
                            value={formatCurrency(stats.net)}
                            hint={
                                stats.savingsRate === null
                                    ? "No income this month"
                                    : `${stats.savingsRate.toFixed(0)}% of income saved`
                            }
                            icon={PiggyBank}
                            tone={stats.net >= 0 ? "emerald" : "red"}
                            loading={kpiLoading}
                        />
                    </div>

                    {/* Insights: a failure here only hides these cards */}
                    {insightsError && !insights ? (
                        <Card>
                            <div className="flex flex-col items-center py-8 text-center">
                                <p className="text-sm text-gray-600">Your insights could not be loaded.</p>
                                <Button className="mt-4" variant="secondary" icon={RefreshCw} onClick={reloadInsights}>
                                    Try again
                                </Button>
                            </div>
                        </Card>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                                <SavingsRateCard insights={insights}/>
                                <TopCategoryCard insights={insights}/>
                                <OutlookCard insights={insights}/>
                            </div>

                            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                                <TrendChart insights={insights} className="xl:col-span-2"/>
                                <BudgetWatchCard insights={insights}/>
                            </div>
                        </>
                    )}

                    {/* Cash flow + spending breakdown */}
                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                        <Card className="xl:col-span-2">
                            <CardHeader title="Cash flow" subtitle={`Daily income and expenses in ${monthLabel}`}/>
                            <div className="mt-5">
                                {loading ? (
                                    <div className="h-[320px] animate-pulse rounded-lg bg-gray-100"/>
                                ) : (
                                    <CashFlowChart data={cashFlow}/>
                                )}
                            </div>
                        </Card>

                        <CategoryBreakdown
                            title="Spending by category"
                            subtitle={`Where your money went in ${monthLabel}`}
                            items={expenseBreakdown}
                            tone="red"
                            emptyText="No expenses recorded this month"
                            loading={loading}
                        />
                    </div>

                    {/* Recent activity + income breakdown */}
                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                        <Card className="xl:col-span-2">
                            <CardHeader
                                title="Recent transactions"
                                subtitle="Latest activity this month"
                                action={
                                    <Link
                                        to={FILTER_PATH}
                                        className="text-sm font-medium text-blue-600 transition-colors duration-200 hover:text-blue-700"
                                    >
                                        View all
                                    </Link>
                                }
                            />

                            {loading ? (
                                <ListSkeleton/>
                            ) : recent.length === 0 ? (
                                <p className="py-10 text-center text-sm text-gray-500">
                                    No transactions recorded this month
                                </p>
                            ) : (
                                <div className="mt-2">
                                    {recent.map((transaction) => (
                                        <TransactionInfoCard
                                            key={`${transaction.type}-${transaction.id}`}
                                            title={transaction.name}
                                            icon={transaction.icon}
                                            category={categoryLabel(transaction)}
                                            date={moment(transaction.date).format("DD-MM-YYYY")}
                                            amount={transaction.amount}
                                            type={transaction.type}
                                            hideDeleteBtn
                                        />
                                    ))}
                                </div>
                            )}
                        </Card>

                        <CategoryBreakdown
                            title="Income by category"
                            subtitle={`Where your money came from in ${monthLabel}`}
                            items={incomeBreakdown}
                            tone="emerald"
                            emptyText="No income recorded this month"
                            loading={loading}
                        />
                    </div>
                </div>
            )}

            {/* Quick add modals; the dashboard refreshes in place after a save */}
            <AddTransactionModal type="income" isOpen={addType === "income"} onClose={closeAddModal}
                                 onSuccess={reload}/>
            <AddTransactionModal type="expense" isOpen={addType === "expense"} onClose={closeAddModal}
                                 onSuccess={reload}/>
        </div>
    );
};

const Home = () => {
    // Loads the signed-in user after a refresh; the Dashboard shell waits for it
    useUser();

    return (
        <Dashboard activeMenu="Dashboard">
            <DashboardContent/>
        </Dashboard>
    );
};

export default Home;