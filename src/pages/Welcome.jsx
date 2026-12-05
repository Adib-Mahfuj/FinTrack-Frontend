import {useEffect, useState} from "react";
import {Navigate, useNavigate} from "react-router-dom";
import {Check, LoaderCircle} from "lucide-react";
import toast from "react-hot-toast";
import AddTransactionForm from "../components/AddTransactionForm.jsx";
import OptionGroup from "../components/OptionGroup.jsx";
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
    {label: "Expense", value: "expense", active: "border-red-600 bg-red-50 text-red-700"},
    {label: "Income", value: "income", active: "border-emerald-600 bg-emerald-50 text-emerald-700"},
];

// Lakh/crore grouping is the habit in South Asia, thousands grouping elsewhere
const SOUTH_ASIAN_CURRENCIES = ["BDT", "INR"];
const suggestedFormat = (code) => (SOUTH_ASIAN_CURRENCIES.includes(code) ? "SOUTH_ASIAN" : "INTERNATIONAL");

const StepIndicator = ({current}) => (
    <ol className="flex items-center justify-center gap-3" aria-label="Setup progress">
        {STEPS.map((label, index) => {
            const number = index + 1;
            const done = number < current;
            const active = number === current;

            return (
                <li key={label} className="flex items-center gap-3" aria-current={active ? "step" : undefined}>
                    {index > 0 && <span className={`h-px w-8 sm:w-12 ${done || active ? "bg-blue-600" : "bg-gray-300"}`}/>}
                    <span className="flex items-center gap-2">
                        <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                                done || active ? "bg-blue-600 text-white" : "border border-gray-300 text-gray-500"
                            }`}
                        >
                            {done ? <Check size={14} aria-hidden="true"/> : number}
                        </span>
                        <span
                            className={`text-sm font-medium ${active ? "text-gray-900" : "hidden text-gray-500 sm:inline"}`}
                        >
                            {label}
                        </span>
                    </span>
                </li>
            );
        })}
    </ol>
);

// Step 1: currency and number format. Saving also marks the "check your currency" checklist step as done.
const CurrencyStep = ({userId, onDone}) => {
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
            <h2 className="text-xl font-semibold text-gray-900">Choose your currency</h2>
            <p className="mt-1 mb-6 text-sm text-gray-500">
                Used for every amount in the app. You can change it later in Settings.
            </p>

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

            <p className="mb-6 rounded-lg bg-blue-50/60 px-3 py-2.5 text-sm text-slate-600">
                Your amounts will look like{" "}
                <span className="font-semibold text-slate-900">{formatMoneyWith(preview, 125000)}</span>
            </p>

            <Button size="lg" className="w-full" loading={saving} loadingText="Saving..." onClick={handleSave}>
                Continue
            </Button>
        </>
    );
};

// Step 2: the first transaction, with the same form as everywhere else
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
            <h2 className="text-xl font-semibold text-gray-900">Add your first transaction</h2>
            <p className="mt-1 mb-6 text-sm text-gray-500">
                A recent expense or your salary is perfect. You can edit or delete it later.
            </p>

            <div className="mb-5 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Transaction type">
                {TYPE_OPTIONS.map((option) => {
                    const selected = type === option.value;

                    return (
                        <button
                            key={option.value}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => setType(option.value)}
                            className={`cursor-pointer rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors duration-200
                                focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2
                                ${selected ? option.active : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"}`}
                        >
                            {option.label}
                        </button>
                    );
                })}
            </div>

            {/* The key resets the form when the type changes */}
            <AddTransactionForm
                key={type}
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
            <div className="flex min-h-screen items-center justify-center" style={BACKGROUND} role="status" aria-label="Loading">
                <LoaderCircle className="h-6 w-6 animate-spin text-gray-400"/>
            </div>
        );
    }

    const firstName = user.fullName?.trim().split(/\s+/)[0];

    return (
        <div className="flex min-h-screen flex-col items-center px-5 py-8" style={BACKGROUND}>
            <img src={assets.logo} alt="FinTrack" className="h-9 w-auto"/>

            <main className="animate-fade-up mt-8 w-full max-w-xl">
                <div className="mb-6 text-center">
                    <h1 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-[1.75rem]">
                        {firstName ? `Welcome, ${firstName}` : "Welcome to FinTrack"}
                    </h1>
                    <p className="mt-1.5 text-sm text-gray-500">Two quick steps and your dashboard is ready.</p>
                </div>

                <StepIndicator current={step}/>

                <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-xl shadow-blue-950/5 sm:p-8">
                    {step === 1 ? (
                        <CurrencyStep userId={user.id} onDone={() => setStep(2)}/>
                    ) : (
                        <TransactionStep onFinish={finish}/>
                    )}
                </div>

                <div className="mt-5 text-center">
                    <button
                        type="button"
                        onClick={finish}
                        disabled={finishing}
                        className="cursor-pointer text-sm font-medium text-gray-500 transition-colors duration-200 hover:text-gray-700
                                   focus:outline-none focus-visible:underline disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Skip for now
                    </button>
                </div>
            </main>
        </div>
    );
};

export default Welcome;