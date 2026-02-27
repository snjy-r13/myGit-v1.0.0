import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { NeuCard } from '../../components/ui/NeuCard';
import { NeuBadge } from '../../components/ui/NeuBadge';
import { NeuSkeletonCard } from '../../components/ui/NeuSkeleton';
import { fetchRepos, fetchEvents } from '../../lib/octokit';
import { getLanguageColor, timeAgo, formatNumber, cn } from '../../lib/utils';
import { Star, GitFork, Activity, BookOpen, TrendingUp, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function HomePage() {
    const { token, user } = useAuthStore();
    const navigate = useNavigate();
    const [repos, setRepos] = useState<any[]>([]);
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ repos: 0, stars: 0, commits: 0, issues: 0 });

    useEffect(() => {
        if (!token || !user) return;
        loadData();
    }, [token, user]);

    const loadData = async () => {
        if (!token || !user) return;
        setLoading(true);
        try {
            const [repoData, eventData] = await Promise.all([
                fetchRepos(token, 1, 10),
                fetchEvents(token, user.login),
            ]);
            setRepos(repoData);
            setEvents(eventData.slice(0, 20));

            const totalStars = repoData.reduce((sum: number, r: any) => sum + r.stargazers_count, 0);
            // Count commits from push events in the last 30 days
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            const recentPushEvents = eventData.filter((e: any) =>
                e.type === 'PushEvent' && new Date(e.created_at) > thirtyDaysAgo
            );
            const totalCommits = recentPushEvents.reduce((sum: number, e: any) => sum + (e.payload?.commits?.length || 1), 0);
            setStats({
                repos: user.public_repos || repoData.length,
                stars: totalStars,
                commits: totalCommits,
                issues: 0,
            });
        } catch (err) {
            console.error('Failed to load home data:', err);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        { label: 'Total Public Repos', value: stats.repos, icon: BookOpen, color: 'var(--accent-blue)' },
        { label: 'Stars Received', value: stats.stars, icon: Star, color: 'var(--accent-yellow)' },
        { label: 'Commits (30d)', value: stats.commits || '—', icon: Activity, color: 'var(--accent-green)' },
        { label: 'Open Issues', value: stats.issues || '—', icon: Eye, color: 'var(--accent-pink)' },
    ];

    if (loading) {
        return (
            <div className="p-6 space-y-6">
                <div className="grid grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => <NeuSkeletonCard key={i} />)}
                </div>
                <div className="grid grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => <NeuSkeletonCard key={i} />)}
                </div>
            </div>
        );
    }

    return (
        <div className="h-full overflow-y-auto p-6 space-y-6">
            {/* Header */}
            <div>
                <h1 className="font-heading text-2xl">
                    Welcome back, <span className="text-[var(--accent-blue)]">{user?.login}</span>
                </h1>
                <p className="font-body text-sm text-[var(--text-secondary)] mt-1">
                    Here's what's happening across your repositories
                </p>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-4 gap-4">
                {statCards.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <NeuCard key={stat.label} padding="md">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-mono text-xs text-[var(--text-secondary)] uppercase">{stat.label}</p>
                                    <p className="font-heading text-3xl mt-1">{formatNumber(typeof stat.value === 'number' ? stat.value : 0)}</p>
                                </div>
                                <div className="w-12 h-12 border-2 border-[var(--border)] flex items-center justify-center"
                                    style={{ backgroundColor: stat.color + '22' }}>
                                    <Icon size={24} style={{ color: stat.color }} />
                                </div>
                            </div>
                        </NeuCard>
                    );
                })}
            </div>

            {/* Recent Repos — Horizontal Scroll */}
            <div>
                <div className="flex items-center justify-between mb-3">
                    <h2 className="font-heading text-lg uppercase">Recent Repos</h2>
                    <button
                        onClick={() => navigate('/repos')}
                        className="font-mono text-xs text-[var(--accent-blue)] hover:underline uppercase"
                    >
                        View All →
                    </button>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-2" style={{ scrollbarWidth: 'thin' }}>
                    {repos.map((repo) => (
                        <NeuCard
                            key={repo.id}
                            padding="md"
                            className="min-w-[280px] max-w-[320px] flex-shrink-0 cursor-pointer"
                            onClick={() => navigate(`/repos/${repo.full_name}`)}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2 min-w-0">
                                    <NeuBadge color={repo.private ? 'pink' : 'green'} className="text-[8px]">
                                        {repo.private ? '🔒' : '🌐'}
                                    </NeuBadge>
                                    <p className="font-heading text-sm truncate">{repo.name}</p>
                                </div>
                                <div className="flex items-center gap-1 text-[var(--text-secondary)]">
                                    <Star size={12} />
                                    <span className="font-mono text-xs">{repo.stargazers_count}</span>
                                </div>
                            </div>
                            {repo.description && (
                                <p className="font-body text-xs text-[var(--text-secondary)] mb-3 line-clamp-2">
                                    {repo.description}
                                </p>
                            )}
                            <div className="flex items-center gap-3 text-[10px] font-mono text-[var(--text-secondary)]">
                                {repo.language && (
                                    <span className="flex items-center gap-1">
                                        <span
                                            className="w-3 h-3 border-2 border-[var(--border)] rounded-full"
                                            style={{ backgroundColor: getLanguageColor(repo.language) }}
                                        />
                                        {repo.language}
                                    </span>
                                )}
                                <span className="flex items-center gap-1">
                                    <GitFork size={10} />
                                    {repo.forks_count}
                                </span>
                                <span>{timeAgo(repo.updated_at)}</span>
                            </div>
                        </NeuCard>
                    ))}
                </div>
            </div>

            {/* Activity Feed */}
            <div>
                <h2 className="font-heading text-lg uppercase mb-3">Activity Feed</h2>
                <NeuCard padding="none" hover={false}>
                    <div className="divide-y-2 divide-[var(--border)]">
                        {events.length === 0 ? (
                            <div className="p-8 text-center">
                                <Activity size={32} className="mx-auto text-[var(--text-secondary)] mb-2" />
                                <p className="font-body text-sm text-[var(--text-secondary)]">No recent activity</p>
                            </div>
                        ) : (
                            events.map((event: any, i: number) => (
                                <div key={event.id || i} className="p-3 hover:bg-[var(--accent-yellow)]/5 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={event.actor?.avatar_url}
                                            alt=""
                                            className="w-6 h-6 border-2 border-[var(--border)] flex-shrink-0"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <p className="font-body text-xs">
                                                <span className="font-semibold">{event.actor?.login}</span>
                                                <span className="text-[var(--text-secondary)]"> {getEventAction(event.type)} </span>
                                                <span className="font-mono text-[var(--accent-blue)]">{event.repo?.name}</span>
                                            </p>
                                        </div>
                                        <span className="font-mono text-[10px] text-[var(--text-secondary)] flex-shrink-0">
                                            {timeAgo(event.created_at)}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </NeuCard>
            </div>

        </div>
    );
}

function getEventAction(type: string): string {
    const actions: Record<string, string> = {
        PushEvent: 'pushed to',
        CreateEvent: 'created',
        DeleteEvent: 'deleted',
        WatchEvent: 'starred',
        ForkEvent: 'forked',
        IssuesEvent: 'opened issue in',
        IssueCommentEvent: 'commented on',
        PullRequestEvent: 'opened PR in',
        PullRequestReviewEvent: 'reviewed PR in',
        ReleaseEvent: 'released',
        PublicEvent: 'made public',
    };
    return actions[type] || type.replace('Event', '').toLowerCase();
}
