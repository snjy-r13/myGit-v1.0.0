import React from 'react';
import { cn } from '../../lib/utils';

interface NeuButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'default' | 'yellow' | 'green' | 'pink' | 'blue' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    icon?: React.ReactNode;
}

export function NeuButton({ variant = 'default', size = 'md', icon, children, className, ...props }: NeuButtonProps) {
    const variantClass = variant !== 'default' ? `neu-btn-${variant}` : '';
    const sizeClasses = {
        sm: 'text-xs px-3 py-1.5',
        md: 'text-sm px-5 py-2.5',
        lg: 'text-base px-7 py-3',
    };

    return (
        <button
            className={cn('neu-btn', variantClass, sizeClasses[size], className)}
            {...props}
        >
            {icon && <span className="flex-shrink-0">{icon}</span>}
            {children}
        </button>
    );
}
