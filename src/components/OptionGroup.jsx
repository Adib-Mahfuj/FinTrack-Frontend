import {useId} from "react";
import {Check} from "lucide-react";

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

export default OptionGroup;