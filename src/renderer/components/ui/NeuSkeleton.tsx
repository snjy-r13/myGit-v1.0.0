import React from 'react';
import { cn } from '../../lib/utils';

interface NeuSkeletonProps {
    width?: string;
    height?: string;
    className?: string;
}

export function NeuSkeleton({ width = '100%', height = '20px', className }: NeuSkeletonProps) {
    return (
        <div
            className={cn('neu-loading border-2 border-[var(--border)]', className)}
            style={{ width, height }}
        />
    );
}

export function NeuSkeletonCard({ className }: { className?: string }) {
    return (
        <div className={cn('neu-card p-5 space-y-3', className)}>
            <NeuSkeleton height="16px" width="60%" />
            <NeuSkeleton height="12px" width="90%" />
            <NeuSkeleton height="12px" width="40%" />
        </div>
    );
}
