import {useMemo} from "react";
import moment from "moment";
import {Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis} from "recharts";
import {Card, CardHeader} from "./Card.jsx";
import {CHART_COLORS, formatCompactNumber, formatCurrency, getNiceScale} from "../util/util.js";

const AXIS_TICK = {fontSize: 12, fill: "#64748b"};

const TooltipRow = ({label, value, color}) => (
    <div className="flex items-center justify-between gap-6">
        <dt className="flex items-center gap-1.5 text-gray-600">
            <span className="h-2 w-2 rounded-full" style={{backgroundColor: color}}/>
            {label}
        </dt>
        <dd className="font-medium text-gray-900">{value}</dd>
    </div>
);

const TrendTooltip = ({active, payload}) => {
    if (!active || !payload?.length) return null;

    const point = payload[0].payload;

    return (
        <div className="min-w-[190px] rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
            <p className="text-sm font-semibold text-gray-900">
                {point.title}
                {point.partial && <span className="font-normal text-gray-500"> (so far)</span>}
            </p>
            <dl className="mt-2 space-y-1 text-xs">
                <TooltipRow label="Income" value={formatCurrency(point.income)} color={CHART_COLORS.income}/>
                <TooltipRow label="Expense" value={formatCurrency(point.expense)} color={CHART_COLORS.expense}/>
                <div className="flex justify-between gap-6 border-t border-gray-100 pt-1 font-semibold text-gray-900">
                    <dt>Net</dt>
                    <dd>{formatCurrency(point.income - point.expense)}</dd>
                </div>
            </dl>
        </div>
    );
};

// One sentence about the pace of spending, based on the same-days comparison from the server
const PaceLine = ({change}) => {
    if (change === null || change === undefined) return null;

    if (Math.abs(change) < 5) {
        return <p className="text-sm text-gray-600">Your spending is about the same as at this point last month.</p>;
    }

    const lower = change < 0;

    return (
        <p className={`text-sm font-medium ${lower ? "text-emerald-600" : "text-red-600"}`}>
            Your spending is {Math.abs(change).toFixed(0)}% {lower ? "lower" : "higher"} than at this point last month.
        </p>
    );
};

// Income and expenses month by month, with the average net of the finished months
const TrendChart = ({insights, className = ""}) => {
    const data = useMemo(
        () =>
            (insights?.trend ?? []).map((point) => {
                const date = moment(point.month, "YYYY-MM");

                return {
                    label: date.format("MMM"),
                    title: date.format("MMMM YYYY"),
                    partial: date.isSame(moment(), "month"),
                    income: Number(point.income),
                    expense: Number(point.expense),
                };
            }),
        [insights]
    );

    const maxValue = useMemo(
        () => Math.max(0, ...data.map((point) => Math.max(point.income, point.expense))),
        [data]
    );
    const scale = useMemo(() => getNiceScale(maxValue), [maxValue]);

    const average = insights?.averageNet;
    const months = insights?.averageMonths ?? 0;

    return (
        <Card className={className}>
            <CardHeader title="Monthly trend" subtitle="Income and expenses month by month"/>

            <div className="mt-5">
                {!insights ? (
                    <div className="h-[260px] animate-pulse rounded-lg bg-gray-100"/>
                ) : data.length === 0 ? (
                    <div className="flex h-[260px] items-center justify-center rounded-lg bg-gray-50 text-sm text-gray-500">
                        Your trend appears once you add transactions
                    </div>
                ) : (
                    <>
                        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <PaceLine change={insights.expense?.changePercent}/>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full" style={{backgroundColor: CHART_COLORS.income}}/>
                                    Income
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full" style={{backgroundColor: CHART_COLORS.expense}}/>
                                    Expense
                                </span>
                            </div>
                        </div>

                        <div className="h-[230px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data} margin={{top: 8, right: 8, left: 0, bottom: 0}} barGap={3}>
                                    <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 3"/>
                                    <XAxis dataKey="label" tickLine={false} axisLine={{stroke: "#e2e8f0"}} tick={AXIS_TICK}/>
                                    <YAxis
                                        width={44}
                                        domain={[0, scale.max]}
                                        ticks={scale.ticks}
                                        tickLine={false}
                                        axisLine={false}
                                        tick={AXIS_TICK}
                                        tickFormatter={formatCompactNumber}
                                    />
                                    <Tooltip content={<TrendTooltip/>} cursor={{fill: "#f1f5f9"}}/>
                                    <Bar dataKey="income" fill={CHART_COLORS.income} radius={[3, 3, 0, 0]} maxBarSize={28}/>
                                    <Bar dataKey="expense" fill={CHART_COLORS.expense} radius={[3, 3, 0, 0]} maxBarSize={28}/>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <p className="mt-3 text-xs text-gray-500">
                            {average === null || average === undefined ? (
                                "Your average appears after your first full month."
                            ) : (
                                <>
                                    Average net over the last {months} full {months === 1 ? "month" : "months"}:{" "}
                                    <span className={`font-medium ${Number(average) >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                                        {formatCurrency(average)}
                                    </span>
                                </>
                            )}
                        </p>
                    </>
                )}
            </div>
        </Card>
    );
};

export default TrendChart;