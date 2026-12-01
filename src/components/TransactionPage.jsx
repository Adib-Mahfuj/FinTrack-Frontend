import {useEffect, useMemo, useRef, useState} from "react";
import axios from "axios";
import moment from "moment";
import {Award, Plus, Receipt} from "lucide-react";
import toast from "react-hot-toast";
import Dashboard from "./Dashboard.jsx";
import PageHeader from "./PageHeader.jsx";
import Button from "./Button.jsx";
import StatCard from "./StatCard.jsx";
import Modal from "./Modal.jsx";
import DeleteAlert from "./DeleteAlert.jsx";
import TransactionOverview from "./TransactionOverview.jsx";
import TransactionList from "./TransactionList.jsx";
import AddTransactionModal from "./AddTransactionModal.jsx";
import {useUser} from "../hooks/useUser.jsx";
import usePreviousMonthSummary from "../hooks/usePreviousMonthSummary.js";
import axiosConfig from "../util/axiosConfig.jsx";
import {getErrorMessage} from "../util/errorMessage.js";
import {fetchTransactionPage, fetchTransactionsInRange, getMonthRange, toPageData} from "../util/transactionApi.js";
import {TRANSACTION_TYPES} from "../util/transactionTypes.js";
import {formatCurrency} from "../util/util.js";
import {percentChange, summarize} from "../util/summary.js";

const EMPTY_PAGE = {content: [], totalElements: 0, totalPages: 0};

// One implementation behind both the Income and the Expense pages
const TransactionPage = ({type}) => {
    useUser();

    const config = TRANSACTION_TYPES[type];
    const {endpoints} = config;

    // Whole month: the stat cards and the daily chart need every row
    const [monthTransactions, setMonthTransactions] = useState([]);
    const [monthLoading, setMonthLoading] = useState(true);

    // One page of the list below the chart (page is 1-based)
    const [page, setPage] = useState(1);
    const [listPage, setListPage] = useState(EMPTY_PAGE);
    const [listLoading, setListLoading] = useState(true);
    const [listError, setListError] = useState(false);

    // Bumped after add/delete to load both views again
    const [reloadKey, setReloadKey] = useState(0);
    const listRef = useRef(null);

    const [openAddModal, setOpenAddModal] = useState(false);
    const [deleteId, setDeleteId] = useState(null);

    const {previous, refresh: refreshPrevious} = usePreviousMonthSummary(type);

    const summary = useMemo(() => summarize(monthTransactions), [monthTransactions]);
    const average = summary.count ? summary.total / summary.count : 0;
    const monthLabel = moment().format("MMMM YYYY");

    // Fetch every transaction of the current month (bounded range, not a paged list)
    useEffect(() => {
        const controller = new AbortController();
        const [startDate, endDate] = getMonthRange();

        const loadMonth = async () => {
            setMonthLoading(true);
            try {
                setMonthTransactions(await fetchTransactionsInRange(type, startDate, endDate, controller.signal));
            } catch (error) {
                if (axios.isCancel(error)) return; // a newer request replaced this one
                console.error(`Failed to fetch ${config.noun} details`, error);
                toast.error(getErrorMessage(error, `Failed to fetch ${config.noun} details`));
            } finally {
                if (!controller.signal.aborted) setMonthLoading(false);
            }
        };

        loadMonth();
        return () => controller.abort();
    }, [type, reloadKey, config.noun]);

    // Fetch the requested page of the list
    useEffect(() => {
        const controller = new AbortController();
        let steppingBack = false;

        const loadPage = async () => {
            setListLoading(true);
            setListError(false);
            try {
                const data = toPageData(await fetchTransactionPage(endpoints.list, page, controller.signal));

                // The last row of the last page was deleted: go to the new last page instead of showing nothing
                if (data.content.length === 0 && data.totalPages > 0 && page > data.totalPages) {
                    steppingBack = true;
                    setPage(data.totalPages);
                    return;
                }
                setListPage(data);
            } catch (error) {
                if (axios.isCancel(error)) return; // a newer request replaced this one
                console.error(`Failed to fetch ${config.noun} list`, error);
                setListError(true);
            } finally {
                if (!controller.signal.aborted && !steppingBack) setListLoading(false);
            }
        };

        loadPage();
        return () => controller.abort();
    }, [endpoints.list, page, reloadKey, config.noun]);

    // A new entry can be back-dated into last month, so refresh both views
    const refreshData = () => {
        setReloadKey((key) => key + 1);
        refreshPrevious();
    };

    // New entries are listed newest first, so show the first page
    const handleAdded = () => {
        setPage(1);
        refreshData();
    };

    const handlePageChange = (next) => {
        setPage(next);
        listRef.current?.scrollIntoView({behavior: "smooth", block: "start"});
    };

    const handleDelete = async () => {
        try {
            await axiosConfig.delete(endpoints.remove(deleteId));
            toast.success(`${config.label} deleted successfully`);
            refreshData();
        } catch (error) {
            console.error(`Error deleting ${config.noun}`, error);
            toast.error(error.response?.data?.message || `Failed to delete ${config.noun}`);
        } finally {
            setDeleteId(null);
        }
    };

    // Download the current month as an Excel (.xlsx) file
    const handleDownload = async () => {
        try {
            const response = await axiosConfig.get(endpoints.download, {responseType: "blob"});
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `${type}_details.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            toast.success(`${config.label} details downloaded successfully`);
        } catch (error) {
            console.error(`Error downloading ${config.noun} details`, error);
            toast.error(`Failed to download ${config.noun} details`);
        }
    };

    // Email the current month as an Excel file to the logged-in user
    const handleEmail = async () => {
        try {
            const response = await axiosConfig.get(endpoints.email);
            if (response.status === 200) toast.success(`${config.label} details emailed successfully`);
        } catch (error) {
            console.error(`Error emailing ${config.noun} details`, error);
            toast.error(error.response?.data?.message || `Failed to email ${config.noun} details`);
        }
    };

    // Skeletons only until the first data arrives
    const showSkeleton = monthLoading && monthTransactions.length === 0;

    return (
        <Dashboard activeMenu={config.label}>
            <div className="my-5 mx-auto">
                <PageHeader
                    title={config.label}
                    subtitle={config.pageSubtitle}
                    actions={
                        <Button icon={Plus} onClick={() => setOpenAddModal(true)}>
                            {config.addLabel}
                        </Button>
                    }
                />

                <div className="grid grid-cols-1 gap-6">
                    {/* Summary cards */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                        <StatCard
                            label={config.totalLabel}
                            value={formatCurrency(summary.total)}
                            hint="vs last month"
                            icon={config.icon}
                            tone={config.tone}
                            trend={
                                previous
                                    ? {
                                        value: percentChange(summary.total, previous.total),
                                        positiveIsGood: config.positiveIsGood,
                                    }
                                    : undefined
                            }
                            loading={showSkeleton}
                        />
                        <StatCard
                            label="Transactions"
                            value={String(summary.count)}
                            hint={
                                summary.count
                                    ? `Avg ${formatCurrency(average)} per transaction`
                                    : `No ${config.noun} in ${monthLabel}`
                            }
                            icon={Receipt}
                            tone="blue"
                            loading={showSkeleton}
                        />
                        <StatCard
                            label={config.highestLabel}
                            value={formatCurrency(summary.highest?.amount)}
                            hint={
                                summary.highest
                                    ? `${summary.highest.name} · ${moment(summary.highest.date).format("D MMM")}`
                                    : `No ${config.noun} yet`
                            }
                            icon={Award}
                            tone={config.tone}
                            loading={showSkeleton}
                        />
                    </div>

                    {/* Daily trend */}
                    <TransactionOverview
                        title={config.overviewTitle}
                        subtitle={`${config.overviewSubtitle} in ${monthLabel}`}
                        transactions={monthTransactions}
                        color={config.color}
                        emptyText={config.chartEmptyText}
                    />

                    {/* Transactions of the month, one page at a time */}
                    <div ref={listRef} className="scroll-mt-6">
                        <TransactionList
                            title={config.listTitle}
                            type={type}
                            transactions={listPage.content}
                            emptyTitle={config.listEmptyTitle}
                            emptyDescription={config.listEmptyDescription}
                            onDelete={setDeleteId}
                            onDownload={handleDownload}
                            onEmail={handleEmail}
                            loading={listLoading}
                            error={listError}
                            onRetry={() => setReloadKey((key) => key + 1)}
                            pagination={{
                                page,
                                totalPages: listPage.totalPages,
                                total: listPage.totalElements,
                                onChange: handlePageChange,
                            }}
                        />
                    </div>

                    <AddTransactionModal
                        type={type}
                        isOpen={openAddModal}
                        onClose={() => setOpenAddModal(false)}
                        onSuccess={handleAdded}
                    />

                    <Modal
                        isOpen={deleteId !== null}
                        onClose={() => setDeleteId(null)}
                        title={`Delete ${config.label}`}
                    >
                        <DeleteAlert
                            content={`Delete ${config.noun}? This action cannot be undone.`}
                            onDelete={handleDelete}
                            onCancel={() => setDeleteId(null)}
                        />
                    </Modal>
                </div>
            </div>
        </Dashboard>
    );
};

export default TransactionPage;