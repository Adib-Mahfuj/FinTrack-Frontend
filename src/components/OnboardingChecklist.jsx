import {Link} from "react-router-dom";
import {Check, Plus, X} from "lucide-react";
import {Card} from "./Card.jsx";
import Button from "./Button.jsx";

// First-run checklist at the top of the dashboard. Each step is done when its data exists on the server,
// so it ticks itself off; the user can only hide the whole card.
const OnboardingChecklist = ({status, onDismiss, onAddIncome, onAddExpense}) => {
    const steps = [
        {
            key: "transaction",
            done: status.hasTransaction,
            title: "Add a transaction",
            description: "Record a salary or a recent expense.",
        },
        {
            key: "budget",
            done: status.hasBudget,
            title: "Set a budget",
            description: "Get warned at 80% and 100% of a limit.",
            to: "/budgets",
            cta: "Set budget",
        },
        {
            key: "recurring",
            done: status.hasRecurring,
            title: "Add a recurring item",
            description: "Salary, rent or a subscription that records itself.",
            to: "/recurring",
            cta: "Add rule",
        },
        {
            key: "currency",
            done: status.currencyChosen,
            title: "Check your currency",
            description: "Currency and number format you use.",
            to: "/settings",
            cta: "Open settings",
        },
    ];

    const doneCount = steps.filter((step) => step.done).length;
    const percent = Math.round((doneCount / steps.length) * 100);

    return (
        <Card>
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900">Finish setting up FinTrack</h3>
                    <p className="mt-0.5 text-sm text-gray-500">
                        {doneCount} of {steps.length} done
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onDismiss}
                    aria-label="Hide getting started"
                    title="Hide"
                    className="-mr-1 -mt-1 shrink-0 cursor-pointer rounded-lg p-2 text-gray-400 transition-colors duration-200
                               hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                    <X size={18}/>
                </button>
            </div>

            <div
                className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-100"
                role="progressbar"
                aria-label="Getting started progress"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
            >
                <div className="h-full rounded-full bg-blue-600 transition-all duration-300" style={{width: `${percent}%`}}/>
            </div>

            <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {steps.map((step, index) => (
                    <li
                        key={step.key}
                        className={`flex flex-col rounded-lg border border-gray-200 p-3.5 ${step.done ? "bg-gray-50" : "bg-white"}`}
                    >
                        <div className="flex items-center gap-2.5">
                            <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                                    step.done ? "bg-emerald-600 text-white" : "border border-gray-300 text-gray-500"
                                }`}
                            >
                                {step.done ? <Check size={14} aria-hidden="true"/> : index + 1}
                            </span>
                            <p className={`text-sm font-medium ${step.done ? "text-gray-500" : "text-gray-900"}`}>
                                {step.title}
                                {step.done && <span className="sr-only"> (done)</span>}
                            </p>
                        </div>

                        <p className="mt-1.5 text-xs text-gray-500">{step.description}</p>

                        {!step.done && (
                            <div className="mt-3 flex gap-2">
                                {step.key === "transaction" ? (
                                    <>
                                        <Button variant="secondary" size="sm" icon={Plus} onClick={onAddIncome}>
                                            Income
                                        </Button>
                                        <Button size="sm" icon={Plus} onClick={onAddExpense}>
                                            Expense
                                        </Button>
                                    </>
                                ) : (
                                    <Button as={Link} to={step.to} variant="secondary" size="sm">
                                        {step.cta}
                                    </Button>
                                )}
                            </div>
                        )}
                    </li>
                ))}
            </ol>
        </Card>
    );
};

export default OnboardingChecklist;