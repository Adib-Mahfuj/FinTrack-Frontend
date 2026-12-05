import {ArrowDownRight, ArrowUpRight} from "lucide-react";
import {Card} from "./Card.jsx";

// Percent change badge; `positiveIsGood` flips the colors for expenses. Renders nothing without a baseline.
const Change = ({value, positiveIsGood}) => {
    if (value === null || value === undefined) return null;

    const neutral = Math.abs(value) < 0.05;
    const good = positiveIsGood ? value >= 0 : value <= 0;
    const Icon = value > 0 ? ArrowUpRight : ArrowDownRight;
    const color = neutral
        ? "bg-slate-100 text-slate-600"
        : good
            ? "bg-emerald-50 text-emerald-700"
            : "bg-red-50 text-red-700";

    return (
        <span className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium ${color}`}>
            {!neutral && <Icon size={12}/>}
            {Math.abs(value).toFixed(1)}%
        </span>
    );
};

// One card with the main numbers side by side: 2x2 on small screens, one row from xl up.
// items: [{label, value, hint, title, trend: {value, positiveIsGood}, loading}]
const KpiStrip = ({items}) => (
    <Card padding="p-0">
        <dl className="grid grid-cols-2 xl:grid-cols-4">
            {items.map((item, index) => (
                <div
                    key={item.label}
                    className={`border-gray-200 p-4 sm:p-5
                        ${index % 2 === 1 ? "border-l" : ""}
                        ${index > 0 ? "xl:border-l" : ""}
                        ${index >= 2 ? "border-t xl:border-t-0" : ""}`}
                >
                    <dt className="text-sm font-medium text-gray-500">{item.label}</dt>

                    <dd>
                        {item.loading ? (
                            <div className="mt-2 animate-pulse space-y-2" aria-hidden="true">
                                <div className="h-7 w-28 rounded bg-gray-100"/>
                                <div className="h-4 w-20 rounded bg-gray-100"/>
                            </div>
                        ) : (
                            <>
                                <p className="mt-1.5 break-words text-xl font-semibold leading-tight tracking-tight tabular-nums text-gray-900 sm:text-2xl">
                                    {item.value}
                                </p>
                                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
                                    {item.trend && (
                                        <Change value={item.trend.value} positiveIsGood={item.trend.positiveIsGood}/>
                                    )}
                                    {item.hint && <span title={item.title}>{item.hint}</span>}
                                </div>
                            </>
                        )}
                    </dd>
                </div>
            ))}
        </dl>
    </Card>
);

export default KpiStrip;