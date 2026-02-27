import React, { useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import { NeuCard } from '../../components/ui/NeuCard';
import { NeuButton } from '../../components/ui/NeuButton';
import { NeuBadge } from '../../components/ui/NeuBadge';
import { NeuSkeletonCard } from '../../components/ui/NeuSkeleton';
import { fetchNotifications } from '../../lib/octokit';
import { showToast } from '../../components/ui/NeuToast';
import { timeAgo, cn } from '../../lib/utils';
import { Bell, Check, CheckCheck, Eye, EyeOff, CircleDot, GitPullRequest, Zap, MessageSquare } from 'lucide-react';

const filterOptions = ['all', 'participating', 'subscribed', 'mention'] as const;

export function NotificationsPage() {
    const { token } = useAuthStore();
    const { notifications, setNotifications, filter, setFilter, markAsRead, markAllRead, isLoading, setLoading } = useNotificationStore();

    useEffect(() => {
        if (token) loadNotifications();
        // Auto-refresh every 60s
        const interval = setInterval(() => {
            if (token) loadNotifications();
        }, 60000);
        return () => clearInterval(interval);
    }, [token]);

    const loadNotifications = async () => {
        if (!token) return;
        setLoading(true);
        try {
            const data = await fetchNotifications(token);
            setNotifications(data as any[]);
        } catch (err: any) {
            showToast({ type: 'error', title: 'Failed to load notifications', message: err.message });
        } finally {
            setLoading(false);
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'Issue': return <CircleDot size={14} className="text-[var(--accent-green)]" />;
            case 'PullRequest': return <GitPullRequest size={14} className="text-[var(--accent-blue)]" />;
            case 'CheckSuite': return <Zap size={14} className="text-[var(--accent-yellow)]" />;
            case 'Discussion': return <MessageSquare size={14} className="text-[var(--accent-pink)]" />;
            default: return <Bell size={14} />;
        }
    };

    // Group by repo
    const grouped = notifications.reduce((acc: Record<string, typeof notifications>, n) => {
        const repo = n.repository.full_name;
        if (!acc[repo]) acc[repo] = [];
        acc[repo].push(n);
        return acc;
    }, {});

    return (
        <div className="h-full overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="font-heading text-2xl uppercase">Notifications</h1>
                <NeuButton size="sm" variant="yellow" icon={<CheckCheck size={14} />} onClick={markAllRead}>
                    Mark All Read
                </NeuButton>
            </div>

            {/* Filters */}
            <div className="flex gap-1">
                {filterOptions.map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={cn(
                            'px-3 py-2 text-xs font-mono uppercase border-2 border-[var(--border)] transition-all',
                            filter === f ? 'bg-[var(--text-primary)] text-[var(--bg-card)]' : 'bg-[var(--bg-card)] hover:bg-[var(--accent-yellow)]'
                        )}
                    >
                        {f}
                    </button>
                ))}
            </div>

            {isLoading ? (
                <div className="space-y-3">
                    {[...Array(5)].map((_, i) => <NeuSkeletonCard key={i} />)}
                </div>
            ) : notifications.length === 0 ? (
                <NeuCard padding="lg" hover={false} className="text-center">
                    <Bell size={32} className="mx-auto text-[var(--text-secondary)] mb-2" />
                    <p className="font-heading text-lg">ALL CLEAR</p>
                    <p className="font-body text-sm text-[var(--text-secondary)]">No unread notifications</p>
                </NeuCard>
            ) : (
                Object.entries(grouped).map(([repo, items]) => (
                    <div key={repo}>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="font-heading text-xs uppercase">{repo}</span>
                            <NeuBadge className="text-[8px]">{items.length}</NeuBadge>
                        </div>
                        <NeuCard padding="none" hover={false}>
                            <div className="divide-y-2 divide-[var(--border)]">
                                {items.map((n) => (
                                    <div
                                        key={n.id}
                                        className={cn(
                                            'flex items-center gap-3 px-4 py-3 transition-colors',
                                            n.unread ? 'bg-[var(--accent-yellow)]/5' : ''
                                        )}
                                    >
                                        {getTypeIcon(n.subject.type)}
                                        <div className="flex-1 min-w-0">
                                            <p className={cn('font-body text-sm truncate', n.unread && 'font-bold')}>
                                                {n.subject.title}
                                            </p>
                                            <p className="font-mono text-[10px] text-[var(--text-secondary)]">
                                                {n.reason} · {timeAgo(n.updated_at)}
                                            </p>
                                        </div>
                                        <div className="flex gap-1">
                                            {n.unread && (
                                                <button
                                                    onClick={() => markAsRead(n.id)}
                                                    className="p-1 border border-[var(--border)] hover:bg-[var(--accent-green)] transition-colors"
                                                    title="Mark read"
                                                >
                                                    <Check size={12} />
                                                </button>
                                            )}
                                            <button
                                                className="p-1 border border-[var(--border)] hover:bg-[var(--accent-pink)] hover:text-white transition-colors"
                                                title="Unsubscribe"
                                            >
                                                <EyeOff size={12} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </NeuCard>
                    </div>
                ))
            )}
        </div>
    );
}
