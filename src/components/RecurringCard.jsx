import {useState} from "react";
import {Pause, Pencil, Play, Trash2} from "lucide-react";
import IconTile from "./IconTile.jsx";
import {STATUS_STYLES, describeNextRun, formatDate, frequencyLabel} from "../util/recurring.js";
import {formatCurrency} from "../util/util.js";

const ActionButton = ({label, hover, onClick, disabled, children}) => (
    <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        title={label}
        className={`cursor-pointer rounded-lg p-2 text-slate-400 transition-colors duration-200 ${hover}
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
                    disabled:cursor-not-allowed disabled:opacity-50`}>
        {children}
    </button>
);

const nextLine = (rule) => {
    if (rule.status === "ACTIVE") return `Next: ${describeNextRun(rule.nextRunDate)}`;
    if (rule.status === "PAUSED") return "Paused · skips its dates until you resume it";
    return rule.endDate ? `Ended on ${formatDate(rule.endDate)}` : "Ended";
};

// One rule row: name, schedule, next run, amount and actions
const RecurringCard = ({rule, onEdit, onDelete, onToggle}) => {
    const [busy, setBusy] = useState(false);
    const status = STATUS_STYLES[rule.status] ?? STATUS_STYLES.ACTIVE;
    const isIncome = rule.type === "income";

    const handleToggle = async () => {
        setBusy(true);
        try {
            await onToggle(rule);
        } finally {
            setBusy(false);
        }
    };

    const amount = (
        <span className={`text-sm font-semibold tabular-nums ${isIncome ? "text-emerald-600" : "text-red-600"}`}>
            {isIncome ? "+" : "-"}
            {formatCurrency(rule.amount)}
        </span>
    );

    return (
        <li className="group flex items-center gap-3 px-4 py-4 transition-colors duration-200 hover:bg-blue-50/60 sm:px-5">
            <IconTile icon={rule.icon}/>

            <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium text-gray-900" title={rule.name}>
                        {rule.name}
                    </p>
                    {rule.status !== "ACTIVE" && (
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${status.badge}`}>
                            {status.label}
                        </span>
                    )}
                </div>
                <p className="mt-0.5 truncate text-xs text-gray-500">
                    {frequencyLabel(rule.frequency)} · {rule.categoryName}
                </p>
                <p className="mt-0.5 truncate text-xs tabular-nums text-gray-500">{nextLine(rule)}</p>
                {/* On phones the amount moves under the text so the three buttons keep their room */}
                <p className="mt-1 sm:hidden">{amount}</p>
            </div>

            <div className="hidden shrink-0 sm:block">{amount}</div>

            {/* Revealed on hover, keyboard focus and touch devices */}
            <div className="flex items-center gap-0.5 opacity-0 transition-opacity duration-200 focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                {rule.status !== "ENDED" && (
                    <ActionButton
                        label={rule.status === "ACTIVE" ? `Pause ${rule.name}` : `Resume ${rule.name}`}
                        hover="hover:bg-amber-50 hover:text-amber-600"
                        onClick={handleToggle}
                        disabled={busy}>
                        {rule.status === "ACTIVE" ? <Pause size={16}/> : <Play size={16}/>}
                    </ActionButton>
                )}
                <ActionButton
                    label={`Edit ${rule.name}`}
                    hover="hover:bg-blue-100 hover:text-blue-600"
                    onClick={() => onEdit(rule)}>
                    <Pencil size={16}/>
                </ActionButton>
                <ActionButton
                    label={`Delete ${rule.name}`}
                    hover="hover:bg-red-50 hover:text-red-600"
                    onClick={() => onDelete(rule)}>
                    <Trash2 size={16}/>
                </ActionButton>
            </div>
        </li>
    );
};

export default RecurringCard;