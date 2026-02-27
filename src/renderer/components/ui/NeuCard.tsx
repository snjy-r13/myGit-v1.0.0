import React from 'react';
import { cn } from '../../lib/utils';

interface NeuCardProps extends React.HTMLAttributes<HTMLDivElement> {
    hover?: boolean;
    padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function NeuCard({ hover = true, padding = 'md', children, className, ...props }: NeuCardProps) {
    const paddingClasses = {
        none: '',
        sm: 'p-3',
        md: 'p-5',
        lg: 'p-8',
    };

    return (
        <div
            className={cn(
                'neu-card',
                paddingClasses[padding],
                !hover && 'hover:transform-none hover:shadow-neu',
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
}
