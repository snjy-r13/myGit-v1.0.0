import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { NeuCard } from '../../components/ui/NeuCard';
import { NeuButton } from '../../components/ui/NeuButton';
import { NeuInput } from '../../components/ui/NeuInput';
import { NeuBadge } from '../../components/ui/NeuBadge';
import { NeuTabs } from '../../components/ui/NeuTabs';
import { searchRepos } from '../../lib/octokit';
import { getLanguageColor, formatNumber, timeAgo, debounce } from '../../lib/utils';
import { Search as SearchIcon, Star, GitFork, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { showToast } from '../../components/ui/NeuToast';

const scopeTabs = [
    { id: 'repositories', label: 'REPOS' },
    { id: 'code', label: 'CODE' },
    { id: 'issues', label: 'ISSUES' },
    { id: 'users', label: 'USERS' },
];

export function ExplorePage() {
    const { token } = useAuthStore();
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [scope, setScope] = useState('repositories');
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const doSearch = async (q: string) => {
        if (!token || !q.trim()) return;
        setLoading(true);
        try {
            const data = await searchRepos(token, q);
            setResults(data.items || []);
        } catch (err: any) {
            showToast({ type: 'error', title: 'Search failed', message: err.message });
        } finally {
            setLoading(false);
        }
    };

    const debouncedSearch = debounce(doSearch, 300);

    return (
        <div className="h-full overflow-y-auto p-6 space-y-4">
            <h1 className="font-heading text-2xl uppercase">Explore</h1>

            <NeuInput
                placeholder="Search GitHub... (repos, code, users)"
                icon={<SearchIcon size={16} />}
                value={query}
                onChange={(e) => { setQuery(e.target.value); debouncedSearch(e.target.value); }}
                className="text-base"
            />

            <NeuTabs tabs={scopeTabs} activeTab={scope} onTabChange={setScope} />

            {loading ? (
                <div className="text-center py-8">
                    <div className="neu-loading w-full h-2 max-w-xs mx-auto" />
                    <p className="font-mono text-xs text-[var(--text-secondary)] mt-4">SEARCHING...</p>
                </div>
            ) : results.length > 0 ? (
                <div className="space-y-3">
                    {results.map((repo: any) => (
                        <NeuCard
                            key={repo.id}
                            padding="md"
                            className="cursor-pointer"
                            onClick={() => navigate(`/repos/${repo.full_name}`)}
                        >
                            <div className="flex items-center gap-3">
                                <img src={repo.owner.avatar_url} alt="" className="w-8 h-8 border-2 border-[var(--border)]" />
                                <div className="flex-1 min-w-0">
                                    <p className="font-heading text-sm">{repo.full_name}</p>
                                    <p className="font-body text-xs text-[var(--text-secondary)] truncate">{repo.description}</p>
                                </div>
                                <div className="flex items-center gap-3 text-xs font-mono text-[var(--text-secondary)]">
                                    {repo.language && (
                                        <span className="flex items-center gap-1">
                                            <span className="w-2.5 h-2.5 border border-[var(--border)] rounded-full" style={{ backgroundColor: getLanguageColor(repo.language) }} />
                                            {repo.language}
                                        </span>
                                    )}
                                    <span className="flex items-center gap-1"><Star size={12} />{formatNumber(repo.stargazers_count)}</span>
                                    <span className="flex items-center gap-1"><GitFork size={12} />{formatNumber(repo.forks_count)}</span>
                                </div>
                            </div>
                        </NeuCard>
                    ))}
                </div>
            ) : query ? (
                <NeuCard padding="lg" hover={false} className="text-center">
                    <SearchIcon size={32} className="mx-auto text-[var(--text-secondary)] mb-2" />
                    <p className="font-heading text-lg">NO RESULTS</p>
                    <p className="font-body text-sm text-[var(--text-secondary)]">Try a different query</p>
                </NeuCard>
            ) : (
                <NeuCard padding="lg" hover={false} className="text-center">
                    <TrendingUp size={32} className="mx-auto text-[var(--accent-yellow)] mb-2" />
                    <p className="font-heading text-lg">DISCOVER</p>
                    <p className="font-body text-sm text-[var(--text-secondary)]">Search for repos, code, users, and more</p>
                </NeuCard>
            )}
        </div>
    );
}
