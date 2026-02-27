import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface NeuModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    width?: string;
}

export function NeuModal({ isOpen, onClose, title, children, width = 'max-w-lg' }: NeuModalProps) {
    const modalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEsc);
        }
        return () => document.removeEventListener('keydown', handleEsc);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div
                ref={modalRef}
                className={cn(
                    'relative bg-[var(--bg-card)] border-3 border-[var(--border)]',
                    'shadow-[8px_8px_0px_var(--border)] animate-scale-in',
                    'w-full mx-4',
                    width
                )}
            >
                {/* Title bar */}
                <div className="flex items-center justify-between border-b-3 border-[var(--border)] px-5 py-3 bg-[var(--accent-yellow)]">
                    <h2
                        className="font-heading text-lg text-[var(--text-primary)] uppercase"
                        style={{ transform: 'rotate(-1deg)' }}
                    >
                        {title}
                    </h2>
                    <button
                        onClick={onClose}
                        className="no-drag p-1 hover:bg-black hover:text-white transition-colors border-2 border-[var(--border)]"
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-5 max-h-[70vh] overflow-y-auto">
                    {children}
                </div>
            </div>
        </div>
    );
}
