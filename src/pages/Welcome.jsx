import {useEffect, useState} from "react";
import {Navigate, useNavigate} from "react-router-dom";
import {LoaderCircle} from "lucide-react";
import toast from "react-hot-toast";
import AddTransactionForm from "../components/AddTransactionForm.jsx";
import OptionGroup from "../components/OptionGroup.jsx";
import SegmentedControl from "../components/SegmentedControl.jsx";
import Input from "../components/input.jsx";
import Button from "../components/Button.jsx";
import {assets} from "../assets/assests.js";
import {useUser} from "../hooks/useUser.jsx";
import {cacheSettings, useSettings, useSettingsLoader} from "../hooks/useSettings.js";
import useOnboarding from "../hooks/useOnboarding.js";
import useCategoriesByType from "../hooks/useCategoriesByType.js";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {getErrorMessage} from "../util/errorMessage.js";
import {TRANSACTION_TYPES} from "../util/transactionTypes.js";
import {
    applySettings,
    CURRENCIES,
    formatMoneyWith,
    formatNumberWith,
    NUMBER_FORMATS,
} from "../util/currencySettings.js";

// Same soft backdrop as the login and signup pages
const BACKGROUND = {backgroundImage: "linear-gradient(135deg, #f7fbff 0%, #e8f1ff 55%, #dbe9ff 100%)"};

const STEPS = ["Currency", "First transaction"];

const CURRENCY_OPTIONS = CURRENCIES.map((currency) => ({
    value: currency.code,
    label: `${currency.code} · ${currency.name}`,
}));

const TYPE_OPTIONS = [
    {label: "Expense", value: "expense", activeClass: "text-red-700"},
    {label: "Income", value: "income", activeClass: "text-emerald-700"},
];

// Lakh/crore grouping is the habit in South Asia, thousands grouping elsewhere
const SOUTH_ASIAN_CURRENCIES = ["BDT", "INR"];
const suggestedFormat = (code) => (SOUTH_ASIAN_CURRENCIES.includes(code) ? "SOUTH_ASIAN" : "INTERNATIONAL");

const StepProgress = ({current}) => (
    <div>
        <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-slate-900">
                Step {current} of {STEPS.length}
            </span>
            <span className="text-slate-600">{STEPS[current - 1]}</span>
        </div>

        <div
            className="mt-2 grid grid-cols-2 gap-2"
            role="progressbar"
            aria-label="Setup progress"
            aria-valuemin={1}
            aria-valuemax={STEPS.length}
            aria-valuenow={current}
        >
            {STEPS.map((label, index) => (
                <span
                    key={label}
                    className={`h-1.5 rounded-full transition-colors duration-300 ${
                        index < current ? "bg-blue-600" : "bg-blue-200/70"
                    }`}
                />
            ))}
        </div>
    </div>
);

const StepHeader = ({title, subtitle}) => (
    <header className="mb-5">
        <h1 className="text-xl font-semibold tracking-tight text-gray-900 sm:text-2xl">{title}</h1>
        <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
    </header>
);

// Step 1: currency and number format. Saving also marks the "check your currency" checklist step as done.
const CurrencyStep = ({userId, firstName, onDone}) => {
    const saved = useSettings();
    const [draft, setDraft] = useState({currencyCode: saved.currencyCode, numberFormat: saved.numberFormat});
    const [saving, setSaving] = useState(false);

    const preview = {...saved, ...draft};

    const handleCurrencyChange = (code) =>
        setDraft({currencyCode: code, numberFormat: suggestedFormat(code)});

    const handleSave = async () => {
        setSaving(true);
        try {
            const response = await axiosConfig.put(API_ENDPOINTS.SETTINGS, {...saved, ...draft});
            cacheSettings(userId, response.data);
            applySettings(response.data);
            onDone();
        } catch (error) {
            console.error("Failed to save settings", error);
            toast.error(getErrorMessage(error, "Failed to save your settings. Please try again."));
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <StepHeader
                title={firstName ? `Welcome, ${firstName}` : "Welcome to FinTrack"}
                subtitle="Choose the currency and number format you use. You can change them later in Settings."
            />

            <Input
                label="Currency"
                isSelect
                options={CURRENCY_OPTIONS}
                value={draft.currencyCode}
                onChange={({target}) => handleCurrencyChange(target.value)}
            />

            <OptionGroup
                legend="Number format"
                value={draft.numberFormat}
                onChange={(value) => setDraft((previous) => ({...previous, numberFormat: value}))}
                options={NUMBER_FORMATS.map((option) => ({
                    ...option,
                    example: formatNumberWith({...preview, numberFormat: option.value}, 1234567.89),
                }))}
            />

            <p className="mb-5 rounded-lg bg-blue-50/60 px-3 py-2.5 text-sm text-slate-600">
                Your amounts will look like{" "}
                <span className="font-semibold text-slate-900">{formatMoneyWith(preview, 125000)}</span>
            </p>

            <Button size="lg" className="w-full" loading={saving} loadingText="Saving..." onClick={handleSave}>
                Continue
            </Button>
        </>
    );
};

// Step 2: the first transaction, with the same form as everywhere else (compact layout)
const TransactionStep = ({onFinish}) => {
    const [type, setType] = useState("expense");
    const config = TRANSACTION_TYPES[type];
    const {categories, loading, addStarterCategories} = useCategoriesByType(type);

    const handleSubmit = async (values) => {
        try {
            const response = await axiosConfig.post(config.endpoints.add, {
                name: values.name.trim(),
                amount: Number(values.amount),
                date: values.date,
                icon: values.icon,
                categoryId: values.categoryId,
            });

            if (response.status === 201) {
                toast.success(`${config.label} added successfully`);
                await onFinish();
            }
        } catch (error) {
            console.error(`Error adding ${config.noun}`, error);
            toast.error(error.response?.data?.message || `Failed to add ${config.noun}`);
        }
    };

    return (
        <>
            <StepHeader
                title="Add your first transaction"
                subtitle="A recent expense or your salary is perfect. You can edit or delete it later."
            />

            <SegmentedControl
                label="Transaction type"
                size="lg"
                className="mb-5"
                options={TYPE_OPTIONS}
                value={type}
                onChange={setType}
            />

            {/* The key resets the form when the type changes */}
            <AddTransactionForm
                key={type}
                compact
                type={type}
                categories={categories}
                categoriesLoading={loading}
                onSubmit={handleSubmit}
                nameLabel={config.nameLabel}
                namePlaceholder={config.namePlaceholder}
                submitLabel={config.addLabel}
                preferredCategoryName={config.preferredCategoryName}
                onAddStarterCategories={addStarterCategories}
            />
        </>
    );
};

const Welcome = () => {
    const navigate = useNavigate();
    const user = useUser();
    const settingsReady = useSettingsLoader(user?.id);
    const {status, loadFailed, completeWelcome} = useOnboarding();
    const [step, setStep] = useState(1);
    const [finishing, setFinishing] = useState(false);

    useEffect(() => {
        document.title = "Welcome · FinTrack";
    }, []);

    // Finishing and skipping end the same way; the welcome page is never shown again
    const finish = async () => {
        setFinishing(true);
        try {
            if (await completeWelcome()) navigate("/dashboard", {replace: true});
        } finally {
            setFinishing(false);
        }
    };

    // Already done, or the status could not be loaded: never trap the user here
    if (loadFailed || status?.welcomeCompleted) return <Navigate to="/dashboard" replace/>;

    if (!user || !settingsReady || !status) {
        return (
            <div className="flex min-h-dvh items-center justify-center" style={BACKGROUND} role="status" aria-label="Loading">
                <LoaderCircle className="h-6 w-6 animate-spin text-gray-400"/>
            </div>
        );
    }

    const firstName = user.fullName?.trim().split(/\s+/)[0];

    return (
        <div className="flex min-h-dvh flex-col" style={BACKGROUND}>
            <header className="flex items-center justify-between px-5 py-4 sm:px-8">
                <img src={assets.logo} alt="FinTrack" className="h-8 w-auto"/>

                <button
                    type="button"
                    onClick={finish}
                    disabled={finishing}
                    className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors duration-200
                               hover:bg-white/60 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
                               disabled:cursor-not-allowed disabled:opacity-60"
                >
                    Skip for now
                </button>
            </header>

            {/* flex-1 + items-center centres the card in the free space; the bottom padding offsets the header */}
            <main className="flex flex-1 items-center justify-center px-5 pb-10">
                <div className="animate-fade-up w-full max-w-[560px]">
                    <StepProgress current={step}/>

                    <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-xl shadow-blue-950/5 sm:p-8">
                        {step === 1 ? (
                            <CurrencyStep userId={user.id} firstName={firstName} onDone={() => setStep(2)}/>
                        ) : (
                            <TransactionStep onFinish={finish}/>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Welcome;