import {useContext} from "react";
import {Link} from "react-router-dom";
import {Check, Plus, Sparkles, X} from "lucide-react";
import {Card} from "./Card.jsx";
import Button from "./Button.jsx";
import {AppContext} from "../context/AppContext.jsx";

// First-run checklist at the top of the dashboard. Each step is done when its data exists on the server,
// so it ticks itself off; the user can only hide the whole card.
const OnboardingChecklist = ({status, onDismiss, onAddIncome, onAddExpense}) => {
    const {user} = useContext(AppContext);
    const firstName = user?.fullName?.trim().split(/\s+/)[0];

    const steps = [
        {
            key: "transaction",
            done: status.hasTransaction,
            title: "Add your first transaction",
            description: "Record a salary or a recent expense. It takes about 20 seconds.",
        },
        {
            key: "budget",
            done: status.hasBudget,
            title: "Set a monthly budget",
            description: "Pick a category and a limit. FinTrack warns you at 80% and 100%.",
            to: "/budgets",
            cta: "Set budget",
        },
        {
            key: "recurring",
            done: status.hasRecurring,
            title: "Add a recurring item",
            description: "Salary, rent or a subscription that records itself every time it is due.",
            to: "/recurring",
            cta: "Add rule",
        },
        {
            key: "currency",
            done: status.currencyChosen,
            title: "Check your currency",
            description: "Choose the currency and number format you use.",
            to: "/settings",
            cta: "Open settings",
        },
    ];

    const doneCount = steps.filter((step) => step.done).length;
    const percent = Math.round((doneCount / steps.length) * 100);
    const isWelcome = !status.hasTransaction;

    return (
        <Card>
            <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Sparkles size={22}/>
                </div>

                <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                        {isWelcome
                            ? firstName ? `Welcome, ${firstName}` : "Welcome to FinTrack"
                            : "Finish setting up FinTrack"}
                    </h3>
                    <p className="mt-0.5 text-sm text-gray-500">
                        {isWelcome
                            ? "A few quick steps to get your first overview. Start with a transaction."
                            : "A few more steps to get the most out of your dashboard."}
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

            <div className="mt-5 flex items-center gap-3">
                <div
                    className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100"
                    role="progressbar"
                    aria-label="Getting started progress"
                    aria-valuenow={percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-300"
                        style={{width: `${percent}%`}}
                    />
                </div>
                <span className="shrink-0 text-xs font-medium tabular-nums text-gray-500">
                    {doneCount} of {steps.length} done
                </span>
            </div>

            <ol className="mt-2 divide-y divide-gray-100">
                {steps.map((step, index) => (
                    <li
                        key={step.key}
                        className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                    >
                        <div className="flex min-w-0 items-start gap-3">
                            <span
                                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                                    step.done
                                        ? "bg-emerald-600 text-white"
                                        : "border border-gray-300 text-gray-500"
                                }`}
                            >
                                {step.done ? <Check size={14} aria-hidden="true"/> : index + 1}
                            </span>

                            <div className="min-w-0">
                                <p className={`text-sm font-medium ${step.done ? "text-gray-500" : "text-gray-900"}`}>
                                    {step.title}
                                    {step.done && <span className="sr-only"> (done)</span>}
                                </p>
                                <p className="mt-0.5 text-sm text-gray-500">{step.description}</p>
                            </div>
                        </div>

                        {!step.done && (
                            <div className="flex shrink-0 gap-2 pl-9 sm:pl-0">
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