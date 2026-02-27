import React from 'react';
import { cn } from '../../lib/utils';

interface NeuBadgeProps {
    children: React.ReactNode;
    color?: 'yellow' | 'green' | 'pink' | 'blue' | 'red' | 'default';
    className?: string;
}

const colorMap = {
    yellow: 'bg-[var(--accent-yellow)] text-black',
    green: 'bg-[var(--accent-green)] text-black',
    pink: 'bg-[var(--accent-pink)] text-black font-bold',
    blue: 'bg-[var(--accent-blue)] text-black font-bold',
    red: 'bg-[var(--accent-red)] text-black font-bold',
    default: 'bg-[var(--bg-card)] text-black',
};

export function NeuBadge({ children, color = 'default', className }: NeuBadgeProps) {
    return (
        <span className={cn('neu-badge', colorMap[color], className)}>
            {children}
        </span>
    );
}
