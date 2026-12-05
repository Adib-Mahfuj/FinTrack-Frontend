import {useState} from "react";
import {Card, CardHeader} from "./Card.jsx";
import SegmentedControl from "./SegmentedControl.jsx";
import {formatCurrency} from "../util/util.js";

const TABS = [
    {value: "expense", label: "Expenses"},
    {value: "income", label: "Income"},
];

const CONFIG = {
    expense: {bar: "bg-red-500", totalLabel: "Total spent", empty: "No expenses recorded this month"},
    income: {bar: "bg-emerald-500", totalLabel: "Total earned", empty: "No income recorded this month"},
};

// Top categories of the month with a share bar; `items` come from groupByCategory()
const CategoryCard = ({monthLabel, expenseItems, incomeItems, loading = false}) => {
    const [tab, setTab] = useState("expense");
    const config = CONFIG[tab];
    const items = tab === "expense" ? expenseItems : incomeItems;
    const total = items.reduce((sum, item) => sum + item.amount, 0);

    return (
        <Card>
            <CardHeader
                title="By category"
                subtitle={monthLabel}
                action={<SegmentedControl label="Category type" options={TABS} value={tab} onChange={setTab}/>}
            />

            <div className="mt-5">
                {loading ? (
                    <div className="animate-pulse space-y-5" aria-hidden="true">
                        <div className="h-8 w-32 rounded bg-gray-100"/>
                        {[...Array(4)].map((_, index) => (
                            <div key={index} className="space-y-2">
                                <div className="h-3 w-2/3 rounded bg-gray-100"/>
                                <div className="h-1.5 rounded-full bg-gray-100"/>
                            </div>
                        ))}
                    </div>
                ) : items.length === 0 ? (
                    <p className="py-10 text-center text-sm text-gray-500">{config.empty}</p>
                ) : (
                    <>
                        <p className="text-2xl font-semibold tabular-nums text-gray-900">{formatCurrency(total)}</p>
                        <p className="text-sm text-gray-500">{config.totalLabel}</p>

                        <ul className="mt-5 space-y-4">
                            {items.map((item) => {
                                const share = total > 0 ? (item.amount / total) * 100 : 0;

                                return (
                                    <li key={item.name}>
                                        <div className="flex items-center justify-between gap-3 text-sm">
                                            <span className="truncate font-medium text-gray-700">{item.name}</span>
                                            <span className="shrink-0 text-gray-500">
                                                <span className="font-medium text-gray-900">
                                                    {formatCurrency(item.amount)}
                                                </span>
                                                {" · "}
                                                {share.toFixed(0)}%
                                            </span>
                                        </div>
                                        <div
                                            className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100"
                                            role="progressbar"
                                            aria-label={`${item.name} share`}
                                            aria-valuenow={Math.round(share)}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                        >
                                            <div
                                                className={`h-full rounded-full ${config.bar}`}
                                                style={{width: `${Math.max(share, 2)}%`}}
                                            />
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </>
                )}
            </div>
        </Card>
    );
};

export default CategoryCard;