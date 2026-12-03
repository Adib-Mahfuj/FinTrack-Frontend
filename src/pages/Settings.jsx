import {useId, useState} from "react";
import toast from "react-hot-toast";
import {Check, Info} from "lucide-react";
import Dashboard from "../components/Dashboard.jsx";
import PageHeader from "../components/PageHeader.jsx";
import {Card, CardHeader} from "../components/Card.jsx";
import Input from "../components/input.jsx";
import Button from "../components/Button.jsx";
import {useUser} from "../hooks/useUser.jsx";
import {cacheSettings, useSettings} from "../hooks/useSettings.js";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {getErrorMessage} from "../util/errorMessage.js";
import {
    applySettings,
    CURRENCIES,
    CURRENCY_DISPLAYS,
    formatMoneyWith,
    formatNumberWith,
    NUMBER_FORMATS,
    WEEK_STARTS,
} from "../util/currencySettings.js";

const CURRENCY_OPTIONS = CURRENCIES.map((currency) => ({
    value: currency.code,
    label: `${currency.code} · ${currency.name}`,
}));

// Selectable cards backed by native radio buttons, so arrow keys and screen readers work
const OptionGroup = ({legend, hint, value, onChange, options}) => {
    const name = useId();

    return (
        <fieldset className="mb-5">
            <legend className="text-sm font-medium text-slate-700">{legend}</legend>
            {hint && <p className="mt-0.5 text-xs text-slate-600">{hint}</p>}

            <div className={`mt-2 grid grid-cols-1 gap-3 ${options.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
                {options.map((option) => {
                    const selected = option.value === value;

                    return (
                        <label
                            key={option.value}
                            className={`flex cursor-pointer flex-col rounded-xl border p-3.5 transition-colors duration-200
                                        focus-within:ring-[3px] focus-within:ring-blue-500/20
                                        ${selected
                                ? "border-blue-500 bg-blue-50"
                                : "border-slate-300 bg-white hover:border-slate-400"}`}
                        >
                            <input
                                type="radio"
                                name={name}
                                value={option.value}
                                checked={selected}
                                onChange={() => onChange(option.value)}
                                className="sr-only"
                            />
                            <span className="flex items-center justify-between gap-2 text-sm font-medium text-slate-900">
                                {option.label}
                                {selected && <Check size={16} className="shrink-0 text-blue-600"/>}
                            </span>
                            {option.example && <span className="mt-1 text-sm text-slate-600">{option.example}</span>}
                        </label>
                    );
                })}
            </div>
        </fieldset>
    );
};

// Shows sample amounts with the settings that are being edited
const Preview = ({settings}) => (
    <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Preview</p>
        <ul className="mt-3 space-y-2 text-sm">
            <li className="flex items-center justify-between gap-3">
                <span className="text-slate-600">Salary</span>
                <span className="font-semibold text-emerald-700">+{formatMoneyWith(settings, 85000)}</span>
            </li>
            <li className="flex items-center justify-between gap-3">
                <span className="text-slate-600">House rent</span>
                <span className="font-semibold text-red-700">-{formatMoneyWith(settings, 20000)}</span>
            </li>
            <li className="flex items-center justify-between gap-3 border-t border-blue-100 pt-2">
                <span className="text-slate-600">Total balance</span>
                <span className="font-semibold text-slate-900">{formatMoneyWith(settings, 1234567.5)}</span>
            </li>
        </ul>
    </div>
);

const Settings = () => {
    const user = useUser();
    const saved = useSettings();
    const [draft, setDraft] = useState(saved);
    const [saving, setSaving] = useState(false);

    const isDirty = Object.keys(saved).some((key) => saved[key] !== draft[key]);
    const setField = (key) => (value) => setDraft((previous) => ({...previous, [key]: value}));

    const handleSave = async () => {
        setSaving(true);
        try {
            const response = await axiosConfig.put(API_ENDPOINTS.SETTINGS, draft);
            cacheSettings(user.id, response.data);
            toast.success("Settings saved");
            // Remounts the page content (see Dashboard.jsx), so every amount uses the new format
            applySettings(response.data);
        } catch (error) {
            console.error("Failed to save settings", error);
            toast.error(getErrorMessage(error, "Failed to save your settings. Please try again."));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dashboard activeMenu="Settings">
            <div className="mx-auto my-5 max-w-3xl">
                <PageHeader title="Settings" subtitle="Choose how FinTrack shows your money and your week."/>

                <div className="grid grid-cols-1 gap-6">
                    <Card>
                        <CardHeader title="Currency and numbers" subtitle="Used for every amount in the app."/>

                        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-5">
                            <div className="md:col-span-3">
                                <Input
                                    label="Currency"
                                    isSelect
                                    options={CURRENCY_OPTIONS}
                                    value={draft.currencyCode}
                                    onChange={({target}) => setField("currencyCode")(target.value)}
                                />

                                <OptionGroup
                                    legend="Show currency as"
                                    value={draft.currencyDisplay}
                                    onChange={setField("currencyDisplay")}
                                    options={CURRENCY_DISPLAYS.map((option) => ({
                                        ...option,
                                        example: formatMoneyWith({...draft, currencyDisplay: option.value}, 1250),
                                    }))}
                                />

                                <OptionGroup
                                    legend="Number format"
                                    value={draft.numberFormat}
                                    onChange={setField("numberFormat")}
                                    options={NUMBER_FORMATS.map((option) => ({
                                        ...option,
                                        example: formatNumberWith({...draft, numberFormat: option.value}, 1234567.89),
                                    }))}
                                />
                            </div>

                            <div className="md:col-span-2">
                                <Preview settings={draft}/>
                            </div>
                        </div>

                        <p className="mt-1 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
                            <Info size={14} className="mt-0.5 shrink-0 text-slate-500"/>
                            Changing the currency only changes how amounts are shown. Your recorded amounts are not
                            converted.
                        </p>
                    </Card>

                    <Card>
                        <CardHeader title="Week" subtitle="Used for weekly figures such as “this week”."/>

                        <div className="mt-5">
                            <OptionGroup
                                legend="First day of the week"
                                value={draft.weekStart}
                                onChange={setField("weekStart")}
                                options={WEEK_STARTS}
                            />
                        </div>
                    </Card>

                    <div className="flex justify-end gap-3">
                        {isDirty && !saving && (
                            <Button variant="secondary" onClick={() => setDraft(saved)}>
                                Discard changes
                            </Button>
                        )}
                        <Button onClick={handleSave} disabled={!isDirty} loading={saving} loadingText="Saving...">
                            Save changes
                        </Button>
                    </div>
                </div>
            </div>
        </Dashboard>
    );
};

export default Settings;