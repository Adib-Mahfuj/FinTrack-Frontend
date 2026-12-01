import {ChevronLeft, ChevronRight} from "lucide-react";
import Button from "./Button.jsx";
import {PAGE_SIZE} from "../util/transactionApi.js";

// Previous / Next bar shared by every paged list. page is 1-based.
const Pagination = ({page, totalPages, total, onChange, disabled = false}) => {
    const from = (page - 1) * PAGE_SIZE + 1;
    const to = Math.min(page * PAGE_SIZE, total);

    return (
        <nav
            aria-label="Pagination"
            className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-gray-100 pt-4 sm:flex-row"
        >
            <p className="text-sm text-gray-500">
                Showing <span className="font-medium text-gray-700">{from}–{to}</span> of{" "}
                <span className="font-medium text-gray-700">{total}</span>
            </p>

            <div className="flex items-center gap-2">
                <Button
                    variant="secondary"
                    size="sm"
                    icon={ChevronLeft}
                    onClick={() => onChange(page - 1)}
                    disabled={disabled || page <= 1}
                >
                    Previous
                </Button>
                <span className="px-2 text-sm text-gray-500">
                    Page {page} of {totalPages}
                </span>
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onChange(page + 1)}
                    disabled={disabled || page >= totalPages}
                >
                    Next
                    <ChevronRight size={16}/>
                </Button>
            </div>
        </nav>
    );
};

export default Pagination;