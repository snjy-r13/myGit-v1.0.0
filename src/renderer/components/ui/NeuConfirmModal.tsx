import React from 'react';
import { NeuModal } from './NeuModal';
import { NeuButton } from './NeuButton';
import { AlertTriangle, Info } from 'lucide-react';

interface NeuConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'primary';
}

export function NeuConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'primary'
}: NeuConfirmModalProps) {
    return (
        <NeuModal isOpen={isOpen} onClose={onClose} title={title}>
            <div className="space-y-6">
                <div className="flex gap-4">
                    <div className={`p-3 border-2 border-[var(--border)] shrink-0 h-fit ${variant === 'danger' ? 'bg-[var(--accent-red)]' : 'bg-[var(--accent-yellow)]'
                        }`}>
                        {variant === 'danger' ? <AlertTriangle size={24} /> : <Info size={24} />}
                    </div>
                    <div>
                        <p className="font-body text-sm leading-relaxed text-[var(--text-primary)]">
                            {message}
                        </p>
                    </div>
                </div>

                <div className="flex gap-3 justify-end pt-2">
                    <NeuButton size="sm" onClick={onClose}>
                        {cancelText}
                    </NeuButton>
                    <NeuButton
                        size="sm"
                        variant={variant === 'danger' ? 'danger' : 'green'}
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                    >
                        {confirmText}
                    </NeuButton>
                </div>
            </div>
        </NeuModal>
    );
}
