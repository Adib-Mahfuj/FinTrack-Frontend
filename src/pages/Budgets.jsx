import {useState} from "react";
import moment from "moment";
import {PiggyBank, Plus} from "lucide-react";
import Dashboard from "../components/Dashboard.jsx";
import PageHeader from "../components/PageHeader.jsx";
import {Card} from "../components/Card.jsx";
import Button from "../components/Button.jsx";
import Modal from "../components/Modal.jsx";
import DeleteAlert from "../components/DeleteAlert.jsx";
import BudgetCard, {BudgetProgress} from "../components/BudgetCard.jsx";
import BudgetFormModal from "../components/BudgetFormModal.jsx";
import {useBudgets} from "../hooks/useBudgets.js";
import {useUser} from "../hooks/useUser.jsx";
import {LEVEL_STYLES} from "../util/budget.js";
import {formatCurrency} from "../util/util.js";

const Stat = ({label, value, hint, tone = "text-gray-900"}) => (
    <div className="rounded-lg bg-gray-50 px-4 py-3">
        <p className="text-xs font-medium text-gray-500">{label}</p>
        <p className={`mt-1 text-base font-semibold tabular-nums ${tone}`}>{value}</p>
        {hint && <p className="mt-0.5 text-xs text-gray-500">{hint}</p>}
    </div>
);

// Month totals: overall progress, what is left and a safe daily amount
const Summary = ({overview}) => {
    const total = Number(overview.totalBudget);
    const spent = Number(overview.totalSpent);
    const remaining = total - spent;
    const style = LEVEL_STYLES[overview.totalLevel] ?? LEVEL_STYLES.OK;
    const perDay = remaining > 0 && overview.daysLeft > 0 ? Math.floor(remaining / overview.daysLeft) : 0;

    return (
        <Card>
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="text-sm text-gray-500">Spent in budgeted categories</p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums text-gray-900">
                        {formatCurrency(spent)}
                        <span className="text-base font-normal text-gray-500"> of {formatCurrency(total)}</span>
                    </p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${style.badge}`}>{style.label}</span>
            </div>

            <div className="mt-4">
                <BudgetProgress
                    percent={Number(overview.totalPercentUsed)}
                    level={overview.totalLevel}
                    label="All budgets used"
                />
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Stat
                    label={remaining >= 0 ? "Remaining" : "Over by"}
                    value={formatCurrency(Math.abs(remaining))}
                    tone={remaining < 0 ? "text-red-700" : undefined}
                />
                <Stat
                    label="Safe to spend per day"
                    value={formatCurrency(perDay)}
                    hint={`${overview.daysLeft} ${overview.daysLeft === 1 ? "day" : "days"} left this month`}
                />
                <Stat
                    label="Outside budgets"
                    value={formatCurrency(overview.unbudgetedSpent)}
                    hint="Spent in categories without a budget"
                />
            </div>
        </Card>
    );
};

const PageSkeleton = () => (
    <div className="animate-pulse space-y-6" aria-hidden="true">
        <div className="h-52 rounded-xl border border-gray-200 bg-white"/>
        <div className="h-72 rounded-xl border border-gray-200 bg-white"/>
    </div>
);

const EmptyState = ({onAdd}) => (
    <Card>
        <div className="flex flex-col items-center px-4 py-10 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <PiggyBank size={28}/>
            </div>
            <p className="text-base font-semibold text-gray-900">Set your first budget</p>
            <p className="mt-1 max-w-sm text-sm text-gray-500">
                Pick an expense category and a monthly limit. FinTrack warns you at 80% and again at 100%.
            </p>
            <Button className="mt-5" icon={Plus} onClick={onAdd}>
                Add your first budget
            </Button>
        </div>
    </Card>
);

const Budgets = () => {
    // Loads the signed-in user after a refresh; without it the Dashboard shell never leaves its spinner
    useUser();

    const {overview, categories, loading, error, reload, createBudget, updateBudget, deleteBudget} = useBudgets();
    const [formState, setFormState] = useState({open: false, budget: null});
    const [deleteTarget, setDeleteTarget] = useState(null);

    const budgets = overview?.budgets ?? [];
    // Only categories without a budget can be picked when adding
    const budgetedIds = new Set(budgets.map((budget) => String(budget.categoryId)));
    const availableCategories = categories.filter((category) => !budgetedIds.has(String(category.id)));

    const openAdd = () => setFormState({open: true, budget: null});
    const openEdit = (budget) => setFormState({open: true, budget});
    const closeForm = () => setFormState((previous) => ({...previous, open: false}));

    const handleSubmit = (values) =>
        formState.budget ? updateBudget(formState.budget.id, values.amountLimit) : createBudget(values);

    const handleDelete = async () => {
        if (await deleteBudget(deleteTarget.id)) setDeleteTarget(null);
    };

    const subtitle = overview
        ? `Monthly limits for ${moment(overview.month, "YYYY-MM").format("MMMM YYYY")}`
        : "Monthly limits for your expense categories";

    let body;
    if (loading && !overview) {
        body = <PageSkeleton/>;
    } else if (error && !overview) {
        body = (
            <Card>
                <div className="flex flex-col items-center px-4 py-10 text-center">
                    <p className="text-sm text-gray-600">{error}</p>
                    <Button className="mt-4" variant="secondary" onClick={reload}>
                        Try again
                    </Button>
                </div>
            </Card>
        );
    } else if (budgets.length === 0) {
        body = <EmptyState onAdd={openAdd}/>;
    } else {
        body = (
            <div className="space-y-6">
                <Summary overview={overview}/>

                <Card padding="p-0" className="overflow-hidden">
                    <div className="border-b border-gray-100 px-4 py-4 sm:px-5">
                        <h3 className="text-base font-semibold text-gray-900">By category</h3>
                        <p className="text-xs text-gray-500">Closest to the limit first</p>
                    </div>
                    <ul className="divide-y divide-gray-100">
                        {budgets.map((budget) => (
                            <BudgetCard key={budget.id} budget={budget} onEdit={openEdit} onDelete={setDeleteTarget}/>
                        ))}
                    </ul>
                </Card>
            </div>
        );
    }

    return (
        <Dashboard activeMenu="Budgets">
            <div className="mx-auto my-5 max-w-4xl">
                <PageHeader
                    title="Budgets"
                    subtitle={subtitle}
                    actions={
                        <Button icon={Plus} onClick={openAdd}>
                            Add budget
                        </Button>
                    }
                />

                {body}
            </div>

            <BudgetFormModal
                isOpen={formState.open}
                onClose={closeForm}
                budget={formState.budget}
                categories={availableCategories}
                onSubmit={handleSubmit}
            />

            <Modal isOpen={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Delete budget">
                <DeleteAlert
                    content={`Delete the ${deleteTarget?.categoryName ?? ""} budget? Your transactions are not affected.`}
                    onDelete={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            </Modal>
        </Dashboard>
    );
};

export default Budgets;