import {useState} from "react";
import {Plus, Repeat} from "lucide-react";
import Dashboard from "../components/Dashboard.jsx";
import PageHeader from "../components/PageHeader.jsx";
import {Card} from "../components/Card.jsx";
import Button from "../components/Button.jsx";
import Modal from "../components/Modal.jsx";
import DeleteAlert from "../components/DeleteAlert.jsx";
import RecurringCard from "../components/RecurringCard.jsx";
import RecurringFormModal from "../components/RecurringFormModal.jsx";
import {useRecurring} from "../hooks/useRecurring.js";
import {useUser} from "../hooks/useUser.jsx";
import {monthlyEquivalent} from "../util/recurring.js";
import {formatCurrency} from "../util/util.js";

const Stat = ({label, value, tone = "text-gray-900"}) => (
    <div className="rounded-lg bg-gray-50 px-4 py-3">
        <p className="text-xs font-medium text-gray-500">{label}</p>
        <p className={`mt-1 text-base font-semibold tabular-nums ${tone}`}>{value}</p>
    </div>
);

// What the active rules add up to in an average month
const Summary = ({rules}) => {
    const active = rules.filter((rule) => rule.status === "ACTIVE");
    const perMonth = (type) =>
        active
            .filter((rule) => rule.type === type)
            .reduce((sum, rule) => sum + monthlyEquivalent(rule.amount, rule.frequency), 0);

    const income = perMonth("income");
    const expense = perMonth("expense");
    const net = income - expense;

    return (
        <Card>
            <p className="text-sm text-gray-500">Every month, on average</p>
            <p className="mt-0.5 text-xs text-gray-500">
                {active.length} active {active.length === 1 ? "rule" : "rules"}. Weekly and yearly rules are averaged per month.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Stat label="Comes in" value={formatCurrency(income)} tone="text-emerald-600"/>
                <Stat label="Goes out" value={formatCurrency(expense)} tone="text-red-600"/>
                <Stat
                    label={net >= 0 ? "Left over" : "Short by"}
                    value={formatCurrency(Math.abs(net))}
                    tone={net >= 0 ? "text-emerald-600" : "text-red-600"}
                />
            </div>
        </Card>
    );
};

const PageSkeleton = () => (
    <div className="animate-pulse space-y-6" aria-hidden="true">
        <div className="h-40 rounded-xl border border-gray-200 bg-white"/>
        <div className="h-72 rounded-xl border border-gray-200 bg-white"/>
    </div>
);

const EmptyState = ({onAdd}) => (
    <Card>
        <div className="flex flex-col items-center px-4 py-10 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Repeat size={28}/>
            </div>
            <p className="text-base font-semibold text-gray-900">Let your regular money add itself</p>
            <p className="mt-1 max-w-sm text-sm text-gray-500">
                Add your salary, rent or a subscription once. FinTrack records it on every due date, even on days
                you do not open the app.
            </p>
            <Button className="mt-5" icon={Plus} onClick={onAdd}>
                Add your first rule
            </Button>
        </div>
    </Card>
);

const Recurring = () => {
    // Loads the signed-in user after a refresh; without it the Dashboard shell never leaves its spinner
    useUser();

    const {overview, categories, loading, error, reload, createRule, updateRule, toggleRule, deleteRule} = useRecurring();
    const [formState, setFormState] = useState({open: false, rule: null});
    const [deleteTarget, setDeleteTarget] = useState(null);

    const rules = overview?.rules ?? [];

    const openAdd = () => setFormState({open: true, rule: null});
    const openEdit = (rule) => setFormState({open: true, rule});
    const closeForm = () => setFormState((previous) => ({...previous, open: false}));

    const handleSubmit = (values) =>
        formState.rule ? updateRule(formState.rule.id, values) : createRule(values);

    const handleDelete = async () => {
        if (await deleteRule(deleteTarget.id)) setDeleteTarget(null);
    };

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
    } else if (rules.length === 0) {
        body = <EmptyState onAdd={openAdd}/>;
    } else {
        body = (
            <div className="space-y-6">
                <Summary rules={rules}/>

                <Card padding="p-0" className="overflow-hidden">
                    <div className="border-b border-gray-100 px-4 py-4 sm:px-5">
                        <h3 className="text-base font-semibold text-gray-900">Your rules</h3>
                        <p className="text-xs text-gray-500">Next to run first</p>
                    </div>
                    <ul className="divide-y divide-gray-100">
                        {rules.map((rule) => (
                            <RecurringCard
                                key={rule.id}
                                rule={rule}
                                onEdit={openEdit}
                                onDelete={setDeleteTarget}
                                onToggle={toggleRule}
                            />
                        ))}
                    </ul>
                </Card>
            </div>
        );
    }

    return (
        <Dashboard activeMenu="Recurring">
            <div className="mx-auto my-5 max-w-4xl">
                <PageHeader
                    title="Recurring"
                    subtitle="Salary, rent and subscriptions that record themselves"
                    actions={
                        <Button icon={Plus} onClick={openAdd}>
                            Add rule
                        </Button>
                    }
                />

                {body}
            </div>

            <RecurringFormModal
                isOpen={formState.open}
                onClose={closeForm}
                rule={formState.rule}
                categories={categories}
                onSubmit={handleSubmit}
            />

            <Modal isOpen={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Delete rule">
                <DeleteAlert
                    content={`Delete "${deleteTarget?.name ?? ""}"? It stops creating transactions. The ones it already created stay in your records.`}
                    onDelete={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            </Modal>
        </Dashboard>
    );
};

export default Recurring;