interface RupiahInputProps {
    id?: string;
    value: string;
    onChange: (rawValue: string) => void;
    placeholder?: string;
    required?: boolean;
    autoFocus?: boolean;
    className?: string;
}

function toDisplayValue(raw: string): string {
    if (!raw) return '';
    const num = Number.parseFloat(raw);
    if (Number.isNaN(num)) return '';
    const integerPart = Math.trunc(Math.abs(num));
    const formatted = new Intl.NumberFormat('id-ID').format(integerPart);
    return num < 0 ? `-${formatted}` : formatted;
}

export function RupiahInput({
    id,
    value,
    onChange,
    placeholder = '0',
    required = false,
    autoFocus = false,
    className = '',
}: RupiahInputProps) {
    const displayValue = toDisplayValue(value);

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        const digits = e.target.value.replaceAll(/\D/g, '');
        if (!digits) {
            onChange('');
            return;
        }
        onChange(String(Number.parseInt(digits, 10)));
    }

    return (
        <div
            className={`flex items-center overflow-hidden rounded-xl border border-slate-300 bg-white focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 ${className}`}
        >
            <span className="border-r border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600 select-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                Rp
            </span>
            <input
                id={id}
                type="text"
                inputMode="numeric"
                required={required}
                autoFocus={autoFocus}
                value={displayValue}
                onChange={handleChange}
                placeholder={placeholder}
                className="w-full bg-transparent px-3 py-2 text-sm text-slate-900 focus:outline-none dark:text-slate-100"
            />
        </div>
    );
}
