import {useState} from "react";
import Modal, {useModal} from "./Modal.jsx";
import EmojiPickerPopup from "./EmojiPickerPopup.jsx";
import Input from "./input.jsx";
import Button from "./Button.jsx";
import {FREQUENCY_OPTIONS, formatDate, frequencyLabel} from "../util/recurring.js";
import {getLocalDateString} from "../util/dateUtil.js";
import {canAutoFocus} from "../util/device.js";
import {getCurrencyLabel} from "../util/util.js";

const MAX_NAME_LENGTH = 100;
// Up to 2 decimals, like every other amount in the app
const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

const TYPES = [
    {value: "income", label: "Income", selected: "border-emerald-300 bg-emerald-50 text-emerald-700"},
    {value: "expense", label: "Expense", selected: "border-red-300 bg-red-50 text-red-700"},
];

const TypeToggle = ({value, onChange}) => (
    <div className="mb-4">
        <p className="mb-1.5 text-sm font-medium text-slate-700">Type</p>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Rule type">
            {TYPES.map((type) => (
                <button
                    key={type.value}
                    type="button"
                    aria-pressed={value === type.value}
                    onClick={() => onChange(type.value)}
                    className={`cursor-pointer rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors duration-200
                                focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
                                ${value === type.value
                        ? type.selected
                        : "border-slate-300 bg-white text-slate-600 hover:border-slate-400"}`}>
                    {type.label}
                </button>
            ))}
        </div>
    </div>
);

const validate = ({values, categoryId, scheduleStart, isEdit}) => {
    const errors = {};

    if (!values.name.trim()) errors.name = "Name is required";
    if (!AMOUNT_PATTERN.test(String(values.amount).trim()) || Number(values.amount) <= 0) {
        errors.amount = "Enter an amount greater than 0 (up to 2 decimals)";
    }
    if (!categoryId) errors.categoryId = "Select a category";

    if (!isEdit) {
        if (!values.startDate) errors.startDate = "Select a start date";
        else if (values.startDate < getLocalDateString()) errors.startDate = "Start date cannot be in the past";
    }
    if (values.endDate && scheduleStart && values.endDate < scheduleStart) {
        errors.endDate = "End date must be on or after the start date";
    }

    return errors;
};

// Short months and leap days are handled by the server; this only tells the user
const scheduleHint = (frequency, startDate) => {
    if (!startDate) return undefined;
    if (frequency === "MONTHLY" && Number(startDate.slice(8, 10)) > 28) {
        return "In months without this day, it runs on the last day of the month.";
    }
    if (frequency === "YEARLY" && startDate.slice(5) === "02-29") {
        return "In years without 29 February, it runs on 28 February.";
    }
    return undefined;
};

// Add mode sets everything; edit mode keeps the schedule and the type fixed
const RecurringForm = ({rule, categories, onSubmit}) => {
    const {onClose} = useModal();
    const isEdit = Boolean(rule);

    const [type, setType] = useState(isEdit ? rule.type : "expense");
    const [values, setValues] = useState(() => ({
        name: rule?.name ?? "",
        icon: rule?.icon ?? "",
        amount: rule ? String(rule.amount) : "",
        categoryId: rule ? String(rule.categoryId) : "",
        frequency: "MONTHLY",
        startDate: getLocalDateString(),
        endDate: rule?.endDate ?? "",
    }));
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const typeCategories = categories.filter((category) => category.type?.toLowerCase() === type);
    const hasCategories = typeCategories.length > 0;
    // The dropdown always shows what will be submitted: the chosen category, else the first of this type
    const selectedCategoryId = typeCategories.some((category) => String(category.id) === values.categoryId)
        ? values.categoryId
        : hasCategories ? String(typeCategories[0].id) : "";
    const categoryOptions = hasCategories
        ? typeCategories.map((category) => ({value: category.id, label: category.name}))
        : [{value: "", label: "No categories available"}];

    const handleChange = (key, value) => {
        setValues((previous) => ({...previous, [key]: value}));
        setErrors((previous) => ({...previous, [key]: undefined}));
    };

    const handleTypeChange = (nextType) => {
        setType(nextType);
        setErrors({});
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const scheduleStart = isEdit ? rule.startDate : values.startDate;
        const validationErrors = validate({values, categoryId: selectedCategoryId, scheduleStart, isEdit});
        setErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) return;

        const payload = {
            categoryId: Number(selectedCategoryId),
            name: values.name.trim(),
            icon: values.icon,
            amount: Number(values.amount),
            endDate: values.endDate || null,
            ...(isEdit ? {} : {frequency: values.frequency, startDate: values.startDate}),
        };

        setLoading(true);
        try {
            const saved = await onSubmit(payload);
            if (saved) onClose();
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} noValidate>
            {!isEdit && <TypeToggle value={type} onChange={handleTypeChange}/>}

            <EmojiPickerPopup icon={values.icon} onSelect={(icon) => handleChange("icon", icon)}/>

            <Input
                value={values.name}
                onChange={({target}) => handleChange("name", target.value)}
                label="Name"
                placeholder={type === "income" ? "e.g. Monthly salary" : "e.g. House rent"}
                type="text"
                maxLength={MAX_NAME_LENGTH}
                autoFocus={canAutoFocus()}
                error={errors.name}
            />

            <Input
                label="Category"
                value={selectedCategoryId}
                onChange={({target}) => handleChange("categoryId", target.value)}
                isSelect={true}
                options={categoryOptions}
                disabled={!hasCategories}
                error={errors.categoryId}
                helperText={
                    !hasCategories ? `No ${type} categories yet. Create one on the Category page first.` : undefined
                }
            />

            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                <Input
                    value={values.amount}
                    onChange={({target}) => handleChange("amount", target.value)}
                    label="Amount"
                    placeholder="0.00"
                    type="number"
                    prefix={getCurrencyLabel()}
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    error={errors.amount}
                />

                {isEdit ? (
                    <div className="mb-4">
                        <p className="mb-1.5 text-sm font-medium text-slate-700">Repeats</p>
                        <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-base text-slate-700 sm:text-sm">
                            {frequencyLabel(rule.frequency)} from {formatDate(rule.startDate)}
                        </p>
                    </div>
                ) : (
                    <Input
                        label="Repeats"
                        value={values.frequency}
                        onChange={({target}) => handleChange("frequency", target.value)}
                        isSelect={true}
                        options={FREQUENCY_OPTIONS}
                    />
                )}
            </div>

            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                {!isEdit && (
                    <Input
                        value={values.startDate}
                        onChange={({target}) => handleChange("startDate", target.value)}
                        label="Starts on"
                        type="date"
                        min={getLocalDateString()}
                        error={errors.startDate}
                        helperText={scheduleHint(values.frequency, values.startDate)}
                    />
                )}

                <Input
                    value={values.endDate}
                    onChange={({target}) => handleChange("endDate", target.value)}
                    label="Ends on (optional)"
                    type="date"
                    min={isEdit ? rule.startDate : values.startDate || undefined}
                    error={errors.endDate}
                    helperText={isEdit ? "Clear the date to repeat until you stop it." : undefined}
                />
            </div>

            {isEdit && (
                <p className="mb-1 text-xs text-slate-500">
                    To change how often it repeats or when it starts, delete this rule and add a new one.
                </p>
            )}

            <div className="mt-6 flex justify-end gap-3 border-t border-gray-100 pt-5">
                {onClose && (
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                )}
                <Button type="submit" loading={loading} loadingText="Saving..." disabled={!hasCategories}>
                    {isEdit ? "Save changes" : "Add rule"}
                </Button>
            </div>
        </form>
    );
};

const RecurringFormModal = ({isOpen, onClose, rule, categories, onSubmit}) => (
    <Modal isOpen={isOpen} onClose={onClose} title={rule ? "Edit recurring rule" : "Add recurring rule"}>
        <RecurringForm key={rule?.id ?? "new"} rule={rule} categories={categories} onSubmit={onSubmit}/>
    </Modal>
);

export default RecurringFormModal;