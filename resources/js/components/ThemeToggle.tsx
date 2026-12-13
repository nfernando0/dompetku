import { useEffect, useState } from 'react';

const STORAGE_KEY = 'dompetku:theme';

export function ThemeToggle({ className = '' }: { className?: string }) {
    const [dark, setDark] = useState(false);

    useEffect(() => {
        setDark(document.documentElement.classList.contains('dark'));
    }, []);

    function toggle() {
        setDark((prev) => {
            const next = !prev;
            document.documentElement.classList.toggle('dark', next);
            try {
                window.localStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light');
            } catch {
                // Ignore storage errors in restricted environments.
            }
            return next;
        });
    }

    return (
        <button
            type="button"
            onClick={toggle}
            title={dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            aria-label={dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            aria-pressed={dark}
            className={`inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 ${className}`}
        >
            {dark ? (
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                    aria-hidden="true"
                >
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
            ) : (
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                    aria-hidden="true"
                >
                    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
            )}
        </button>
    );
}
