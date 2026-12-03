import {useState} from "react";
import Modal, {useModal} from "./Modal.jsx";
import Input from "./input.jsx";
import Button from "./Button.jsx";
import {canAutoFocus} from "../util/device.js";
import {getCurrencyLabel} from "../util/util.js";

// Up to 2 decimals, like every other amount in the app
const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

const validate = ({categoryId, amountLimit}, needsCategory) => {
    const errors = {};

    if (needsCategory && !categoryId) errors.categoryId = "Select a category";
    if (!AMOUNT_PATTERN.test(String(amountLimit).trim()) || Number(amountLimit) <= 0) {
        errors.amountLimit = "Enter an amount greater than 0 (up to 2 decimals)";
    }

    return errors;
};

// Add mode picks a category; edit mode only changes the limit of the given budget
const BudgetForm = ({budget, categories, onSubmit}) => {
    const {onClose} = useModal();
    const isEdit = Boolean(budget);
    const [categoryId, setCategoryId] = useState("");
    const [amountLimit, setAmountLimit] = useState(isEdit ? String(budget.amountLimit) : "");
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const hasCategories = categories.length > 0;
    // Preselect the first category so the dropdown always shows what will be submitted
    const selectedCategoryId = categoryId || (hasCategories ? String(categories[0].id) : "");
    const categoryOptions = hasCategories
        ? categories.map((category) => ({value: category.id, label: category.name}))
        : [{value: "", label: "No categories available"}];

    const handleSubmit = async (event) => {
        event.preventDefault();

        const validationErrors = validate({categoryId: selectedCategoryId, amountLimit}, !isEdit);
        setErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) return;

        setLoading(true);
        try {
            const payload = isEdit
                ? {amountLimit: Number(amountLimit)}
                : {categoryId: Number(selectedCategoryId), amountLimit: Number(amountLimit)};

            const saved = await onSubmit(payload);
            if (saved) onClose();
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} noValidate>
            {isEdit ? (
                <div className="mb-4">
                    <p className="mb-1.5 text-sm font-medium text-slate-700">Category</p>
                    <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-base text-slate-700 sm:text-sm">
                        {budget.categoryName}
                    </p>
                </div>
            ) : (
                <Input
                    label="Category"
                    value={selectedCategoryId}
                    onChange={({target}) => {
                        setCategoryId(target.value);
                        setErrors((previous) => ({...previous, categoryId: undefined}));
                    }}
                    isSelect={true}
                    options={categoryOptions}
                    disabled={!hasCategories}
                    error={errors.categoryId}
                    helperText={
                        !hasCategories
                            ? "Every expense category already has a budget, or you have no expense categories yet."
                            : undefined
                    }
                />
            )}

            <Input
                value={amountLimit}
                onChange={({target}) => {
                    setAmountLimit(target.value);
                    setErrors((previous) => ({...previous, amountLimit: undefined}));
                }}
                label="Monthly limit"
                placeholder="0.00"
                type="number"
                prefix={getCurrencyLabel()}
                min="0"
                step="0.01"
                inputMode="decimal"
                autoFocus={canAutoFocus()}
                error={errors.amountLimit}
                helperText="Starts again from zero on the 1st of every month."
            />

            <div className="mt-6 flex justify-end gap-3 border-t border-gray-100 pt-5">
                {onClose && (
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                )}
                <Button type="submit" loading={loading} loadingText="Saving..." disabled={!isEdit && !hasCategories}>
                    {isEdit ? "Save changes" : "Add budget"}
                </Button>
            </div>
        </form>
    );
};

const BudgetFormModal = ({isOpen, onClose, budget, categories, onSubmit}) => (
    <Modal isOpen={isOpen} onClose={onClose} title={budget ? "Edit budget" : "Add budget"}>
        <BudgetForm key={budget?.id ?? "new"} budget={budget} categories={categories} onSubmit={onSubmit}/>
    </Modal>
);

export default BudgetFormModal;