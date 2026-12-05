import {useState} from "react";
import {RefreshCw} from "lucide-react";
import {Card, CardHeader} from "./Card.jsx";
import SegmentedControl from "./SegmentedControl.jsx";
import Button from "./Button.jsx";
import CashFlowChart from "./CashFlowChart.jsx";
import TrendChart from "./TrendChart.jsx";
import {CHART_COLORS, formatCurrency} from "../util/util.js";

const TABS = [
    {value: "daily", label: "Daily"},
    {value: "monthly", label: "Monthly"},
];

const CHART_HEIGHT = "h-[260px]";

const LegendItem = ({label, color}) => (
    <span className="inline-flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full" style={{backgroundColor: color}}/>
        {label}
    </span>
);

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

const AverageLine = ({average, months}) => {
    if (average === null || average === undefined) {
        return <p className="text-sm text-gray-500">Your average appears after your first full month.</p>;
    }

    return (
        <p className="text-sm text-gray-600">
            Average net over the last {months} full {months === 1 ? "month" : "months"}:{" "}
            <span className={`font-medium ${Number(average) >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                {formatCurrency(average)}
            </span>
        </p>
    );
};

// Daily cash flow of the current month and the month-by-month trend, switched by a tab
const CashFlowCard = ({
                          monthLabel,
                          dailyData,
                          dailyLoading,
                          insights,
                          insightsLoading,
                          insightsError,
                          onRetryInsights,
                          className = "",
                      }) => {
    const [tab, setTab] = useState("daily");
    const daily = tab === "daily";

    let body;
    if (daily) {
        body = dailyLoading ? (
            <div className={`${CHART_HEIGHT} animate-pulse rounded-lg bg-gray-100`}/>
        ) : (
            <CashFlowChart data={dailyData}/>
        );
    } else if (insights) {
        body = <TrendChart insights={insights}/>;
    } else if (insightsLoading || !insightsError) {
        body = <div className={`${CHART_HEIGHT} animate-pulse rounded-lg bg-gray-100`}/>;
    } else {
        body = (
            <div className={`flex ${CHART_HEIGHT} flex-col items-center justify-center rounded-lg bg-gray-50 text-center`}>
                <p className="text-sm text-gray-600">The monthly trend could not be loaded.</p>
                <Button className="mt-3" variant="secondary" size="sm" icon={RefreshCw} onClick={onRetryInsights}>
                    Try again
                </Button>
            </div>
        );
    }

    const footer = daily ? (
        <PaceLine change={insights?.expense?.changePercent}/>
    ) : insights ? (
        <AverageLine average={insights.averageNet} months={insights.averageMonths ?? 0}/>
    ) : null;

    return (
        <Card className={className}>
            <CardHeader
                title="Cash flow"
                subtitle={daily ? `Daily income and expenses in ${monthLabel}` : "Income and expenses month by month"}
                action={<SegmentedControl label="Chart range" options={TABS} value={tab} onChange={setTab}/>}
            />

            <div className="mt-4 flex items-center gap-4 text-xs text-gray-500">
                <LegendItem label="Income" color={CHART_COLORS.income}/>
                <LegendItem label="Expense" color={CHART_COLORS.expense}/>
            </div>

            <div className="mt-2">{body}</div>

            {footer && <div className="mt-4 border-t border-gray-100 pt-3">{footer}</div>}
        </Card>
    );
};

export default CashFlowCard;