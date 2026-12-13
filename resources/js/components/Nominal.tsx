import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { formatCurrency } from '../types/dompetku';

interface NominalVisibilityContextValue {
    visible: boolean;
    toggle: () => void;
}

const NominalVisibilityContext = createContext<NominalVisibilityContextValue>({
    visible: false,
    toggle: () => {},
});

const STORAGE_KEY = 'dompetku:show-nominal';

export function NominalVisibilityProvider({ children }: { children: ReactNode }) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        try {
            if (window.localStorage.getItem(STORAGE_KEY) === 'true') {
                setVisible(true);
            }
        } catch {
            // Ignore storage errors in restricted environments.
        }
    }, []);

    function toggle() {
        setVisible((prev) => {
            const next = !prev;
            try {
                window.localStorage.setItem(STORAGE_KEY, String(next));
            } catch {
                // Ignore storage errors in restricted environments.
            }
            return next;
        });
    }

    return (
        <NominalVisibilityContext.Provider value={{ visible, toggle }}>{children}</NominalVisibilityContext.Provider>
    );
}

export function useNominalVisibility() {
    return useContext(NominalVisibilityContext);
}

export function EyeIcon({ open, className = 'h-4 w-4' }: { open: boolean; className?: string }) {
    if (open) {
        return (
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={className}
                aria-hidden="true"
            >
                <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                <circle cx="12" cy="12" r="3" />
            </svg>
        );
    }

    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
            <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
            <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
            <path d="m2 2 20 20" />
        </svg>
    );
}

export function NominalToggleButton({ className = '' }: { className?: string }) {
    const { visible, toggle } = useNominalVisibility();

    return (
        <button
            type="button"
            onClick={toggle}
            title={visible ? 'Sembunyikan nominal' : 'Lihat nominal'}
            aria-label={visible ? 'Sembunyikan nominal' : 'Lihat nominal'}
            aria-pressed={visible}
            className={`inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 ${className}`}
        >
            <EyeIcon open={visible} />
        </button>
    );
}

export function Nominal({
    value,
    prefix = '',
    currency = 'IDR',
    withToggle = false,
}: {
    value: string | number;
    prefix?: string;
    currency?: string;
    withToggle?: boolean;
}) {
    const { visible } = useNominalVisibility();
    const masked = currency === 'IDR' ? `${prefix}Rp ****` : `${prefix}**** ${currency}`;
    const display = visible ? `${prefix}${formatCurrency(value, currency)}` : masked;

    if (!withToggle) {
        return <span>{display}</span>;
    }

    return (
        <span className="inline-flex items-center gap-1.5">
            <span>{display}</span>
            <NominalToggleButton />
        </span>
    );
}
