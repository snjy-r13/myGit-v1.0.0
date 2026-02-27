import React from 'react';
import { cn } from '../../lib/utils';

interface NeuInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    icon?: React.ReactNode;
    iconPosition?: 'left' | 'right';
    onIconClick?: () => void;
}

export function NeuInput({ label, error, icon, iconPosition = 'left', onIconClick, className, ...props }: NeuInputProps) {
    return (
        <div className="w-full">
            {label && (
                <label className="block font-body font-semibold text-sm mb-1.5 uppercase tracking-wide">
                    {label}
                </label>
            )}
            <div className="relative">
                {icon && (
                    <span
                        className={cn(
                            'absolute top-1/2 -translate-y-1/2 text-[var(--text-secondary)] z-10',
                            iconPosition === 'right' ? 'right-3' : 'left-3',
                            onIconClick && 'cursor-pointer hover:text-[var(--text-primary)] transition-colors'
                        )}
                        onClick={onIconClick}
                    >
                        {icon}
                    </span>
                )}
                <input
                    className={cn('neu-input', className)}
                    style={{
                        paddingLeft: icon && iconPosition === 'left' ? '40px' : undefined,
                        paddingRight: icon && iconPosition === 'right' ? '40px' : undefined,
                    }}
                    {...props}
                />
            </div>
            {error && (
                <p className="mt-1 text-xs font-mono text-[var(--accent-red)]">{error}</p>
            )}
        </div>
    );
}

interface NeuTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
}

export function NeuTextarea({ label, error, className, ...props }: NeuTextareaProps) {
    return (
        <div className="w-full">
            {label && (
                <label className="block font-body font-semibold text-sm mb-1.5 uppercase tracking-wide">
                    {label}
                </label>
            )}
            <textarea
                className={cn('neu-input min-h-[100px] resize-y', error && 'border-[var(--accent-red)]', className)}
                {...props}
            />
            {error && (
                <p className="mt-1 text-xs font-mono text-[var(--accent-red)]">{error}</p>
            )}
        </div>
    );
}
