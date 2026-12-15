import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const styles = {
    success: {
        icon: CheckCircle2,
        wrapper:
            'border-green-200 bg-white text-green-800 dark:border-green-500/30 dark:bg-navy dark:text-green-300',
        iconClass: 'text-green-500',
    },
    error: {
        icon: AlertCircle,
        wrapper:
            'border-red-200 bg-white text-red-800 dark:border-red-500/30 dark:bg-navy dark:text-red-300',
        iconClass: 'text-red-500',
    },
    info: {
        icon: Info,
        wrapper:
            'border-line bg-white text-content dark:border-white/10 dark:bg-navy dark:text-content',
        iconClass: 'text-primary',
    },
};

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const remove = useCallback((id) => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
    }, []);

    const push = useCallback(
        (message, type = 'success') => {
            const id = `${Date.now()}-${Math.random()}`;
            setToasts((current) => [...current, { id, message, type }]);
            window.setTimeout(() => remove(id), 4500);
        },
        [remove],
    );

    const api = useMemo(
        () => ({
            toast: push,
            success: (message) => push(message, 'success'),
            error: (message) => push(message, 'error'),
            info: (message) => push(message, 'info'),
        }),
        [push],
    );

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div className="pointer-events-none fixed inset-0 z-[100] flex flex-col items-end gap-3 p-4 sm:p-6">
                {toasts.map((toast) => {
                    const style = styles[toast.type] ?? styles.info;
                    const Icon = style.icon;

                    return (
                        <div
                            key={toast.id}
                            role="status"
                            className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border px-4 py-3 shadow-card ${style.wrapper}`}
                        >
                            <Icon size={20} className={`mt-0.5 shrink-0 ${style.iconClass}`} />
                            <p className="flex-1 text-sm font-medium">{toast.message}</p>
                            <button
                                type="button"
                                onClick={() => remove(toast.id)}
                                className="shrink-0 rounded-md p-0.5 opacity-60 transition hover:opacity-100"
                                aria-label="Dismiss notification"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }

    return context;
}
