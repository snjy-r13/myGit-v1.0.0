import React from 'react';
import { cn } from '../../lib/utils';

interface NeuSwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: string;
    className?: string;
}

export function NeuSwitch({ checked, onChange, label, className }: NeuSwitchProps) {
    return (
        <label className={cn('inline-flex items-center gap-3 cursor-pointer', className)}>
            <div
                onClick={() => onChange(!checked)}
                className={cn(
                    'relative w-14 h-8 border-3 border-[var(--border)] transition-colors',
                    checked ? 'bg-[var(--accent-green)]' : 'bg-[var(--bg-card)]'
                )}
            >
                <div
                    className={cn(
                        'absolute top-0.5 w-5 h-5 bg-[var(--text-primary)] border-2 border-[var(--border)]',
                        'transition-transform duration-150',
                        checked ? 'translate-x-7' : 'translate-x-0.5'
                    )}
                />
            </div>
            {label && <span className="font-body font-semibold text-sm uppercase">{label}</span>}
        </label>
    );
}
