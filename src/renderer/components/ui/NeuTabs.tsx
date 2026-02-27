import React from 'react';
import { cn } from '../../lib/utils';

interface Tab {
    id: string;
    label: string;
    icon?: React.ReactNode;
}

interface NeuTabsProps {
    tabs: Tab[];
    activeTab: string;
    onTabChange: (tabId: string) => void;
    className?: string;
}

export function NeuTabs({ tabs, activeTab, onTabChange, className }: NeuTabsProps) {
    return (
        <div className={cn('flex border-b-3 border-[var(--border)]', className)}>
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    className={cn('neu-tab', activeTab === tab.id && 'active')}
                >
                    {tab.icon && <span className="mr-1.5 inline-flex">{tab.icon}</span>}
                    {tab.label}
                </button>
            ))}
        </div>
    );
}
