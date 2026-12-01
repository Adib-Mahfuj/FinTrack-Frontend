import {AlertCircle, Download, Inbox, Mail, RefreshCw} from "lucide-react";
import moment from "moment";
import {useState} from "react";
import {Card, CardHeader} from "./Card.jsx";
import Button from "./Button.jsx";
import TransactionInfoCard from "./TransactionInfoCard.jsx";
import Pagination from "./Pagination.jsx";
import {categoryLabel} from "../util/summary.js";

// Placeholder rows while the first page loads
const ListSkeleton = () => (
    <div className="mt-2 grid grid-cols-1 md:grid-cols-2" aria-hidden="true">
        {[...Array(6)].map((_, i) => (
            <div key={i} className="mt-2 flex animate-pulse items-center gap-4 p-3">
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

/**
 * Shared list card for income and expense transactions.
 * Renders the header actions (email / export), one page of rows, the pager and the loading,
 * error and empty states. `pagination` is {page, totalPages, total, onChange} (page is 1-based).
 */
const TransactionList = ({
                             title,
                             type,
                             transactions,
                             emptyTitle,
                             emptyDescription,
                             onDelete,
                             onDownload,
                             onEmail,
                             loading = false,
                             error = false,
                             onRetry,
                             pagination,
                         }) => {
    const [emailLoading, setEmailLoading] = useState(false);
    const [downloadLoading, setDownloadLoading] = useState(false);

    const isBusy = emailLoading || downloadLoading;
    const isEmpty = !transactions || transactions.length === 0;
    const showSkeleton = loading && isEmpty;

    // Runs an async action while keeping its loading flag in sync
    const runWithLoading = async (action, setLoading) => {
        setLoading(true);
        try {
            await action();
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader
                title={title}
                subtitle={`Transactions in ${moment().format("MMMM YYYY")}`}
                action={
                    <>
                        <Button
                            variant="secondary"
                            icon={Mail}
                            loading={emailLoading}
                            loadingText="Emailing..."
                            disabled={isBusy}
                            onClick={() => runWithLoading(onEmail, setEmailLoading)}
                        >
                            Email
                        </Button>
                        <Button
                            variant="secondary"
                            icon={Download}
                            loading={downloadLoading}
                            loadingText="Downloading..."
                            disabled={isBusy}
                            onClick={() => runWithLoading(onDownload, setDownloadLoading)}
                        >
                            Export Excel
                        </Button>
                    </>
                }
            />

            <div aria-busy={loading}>
                {error ? (
                    <div className="flex flex-col items-center py-12 text-center">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-red-50">
                            <AlertCircle className="text-red-500" size={22}/>
                        </div>
                        <h6 className="text-base font-semibold text-gray-900">Could not load transactions</h6>
                        <p className="mt-1 max-w-sm text-sm text-gray-500">Check your connection and try again.</p>
                        <Button variant="secondary" icon={RefreshCw} className="mt-4" onClick={onRetry}>
                            Try again
                        </Button>
                    </div>
                ) : showSkeleton ? (
                    <ListSkeleton/>
                ) : isEmpty ? (
                    <div className="flex flex-col items-center py-12 text-center">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100">
                            <Inbox className="text-gray-400" size={22}/>
                        </div>
                        <h6 className="text-base font-semibold text-gray-900">{emptyTitle}</h6>
                        <p className="mt-1 max-w-sm text-sm text-gray-500">{emptyDescription}</p>
                    </div>
                ) : (
                    <>
                        {/* The previous page stays visible, dimmed, while the next one loads */}
                        <div
                            className={`mt-2 grid grid-cols-1 transition-opacity duration-200 md:grid-cols-2 ${
                                loading ? "opacity-50" : "opacity-100"
                            }`}
                        >
                            {transactions.map((transaction) => (
                                <TransactionInfoCard
                                    key={transaction.id}
                                    title={transaction.name}
                                    icon={transaction.icon}
                                    category={categoryLabel(transaction)}
                                    date={moment(transaction.date).format("DD-MM-YYYY")}
                                    amount={transaction.amount}
                                    type={type}
                                    onDelete={() => onDelete(transaction.id)}
                                />
                            ))}
                        </div>

                        {pagination && pagination.totalPages > 1 && (
                            <Pagination
                                page={pagination.page}
                                totalPages={pagination.totalPages}
                                total={pagination.total}
                                onChange={pagination.onChange}
                                disabled={loading}
                            />
                        )}
                    </>
                )}
            </div>
        </Card>
    );
};

export default TransactionList;