import React, { useState, useEffect, useCallback } from 'react';
import { cn } from '../../lib/utils';
import { X } from 'lucide-react';

interface Toast {
    id: string;
    type: 'success' | 'error' | 'info' | 'warning';
    title: string;
    message?: string;
    duration?: number;
}

let toastListeners: ((toast: Toast) => void)[] = [];

// Global toast trigger
export function showToast(toast: Omit<Toast, 'id'>) {
    const id = Date.now().toString() + Math.random().toString(36).slice(2);
    toastListeners.forEach((listener) => listener({ ...toast, id }));
}

export function NeuToastContainer() {
    const [toasts, setToasts] = useState<Toast[]>([]);

    useEffect(() => {
        const listener = (toast: Toast) => {
            setToasts((prev) => [...prev, toast]);
            setTimeout(() => {
                setToasts((prev) => prev.filter((t) => t.id !== toast.id));
            }, toast.duration || 4000);
        };
        toastListeners.push(listener);
        return () => {
            toastListeners = toastListeners.filter((l) => l !== listener);
        };
    }, []);

    const dismiss = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    return (
        <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-3">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={cn('neu-toast', `neu-toast-${toast.type}`)}
                >
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <p className="font-heading text-sm uppercase">{toast.title}</p>
                            {toast.message && (
                                <p className="font-body text-xs mt-1 text-[var(--text-secondary)]">{toast.message}</p>
                            )}
                        </div>
                        <button
                            onClick={() => dismiss(toast.id)}
                            className="flex-shrink-0 hover:opacity-70 transition-opacity"
                        >
                            <X size={14} />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
