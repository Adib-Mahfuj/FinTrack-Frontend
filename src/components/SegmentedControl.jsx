const SIZES = {
    md: "py-1.5",
    lg: "py-2.5",
};

// Small switch between a few options, e.g. Expense / Income or Daily / Monthly.
// An option may bring its own `activeClass` for the selected text color.
const SegmentedControl = ({options, value, onChange, label, size = "md", className = ""}) => (
    <div
        role="group"
        aria-label={label}
        className={`grid gap-1 rounded-xl bg-slate-100 p-1 ${className}`}
        style={{gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`}}
    >
        {options.map((option) => {
            const selected = option.value === value;

            return (
                <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onChange(option.value)}
                    className={`cursor-pointer whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors duration-200
                                focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${SIZES[size]}
                                ${selected
                        ? `bg-white shadow-sm ${option.activeClass ?? "text-slate-900"}`
                        : "text-slate-600 hover:text-slate-900"}`}
                >
                    {option.label}
                </button>
            );
        })}
    </div>
);

export default SegmentedControl;