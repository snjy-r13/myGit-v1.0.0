import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useRepoStore } from '../../store/repoStore';
import { NeuCard } from '../../components/ui/NeuCard';
import { NeuButton } from '../../components/ui/NeuButton';
import { NeuInput } from '../../components/ui/NeuInput';
import { NeuBadge } from '../../components/ui/NeuBadge';
import { NeuSkeletonCard } from '../../components/ui/NeuSkeleton';
import { fetchRepos, createRepo, deleteRepo } from '../../lib/octokit';
import { getLanguageColor, timeAgo, formatNumber, debounce, cn } from '../../lib/utils';
import { Plus, Star, GitFork, Search, Filter, Archive, Trash2, Lock, Globe } from 'lucide-react';
import { showToast } from '../../components/ui/NeuToast';
import { NeuModal } from '../../components/ui/NeuModal';

const filters = ['all', 'public', 'private', 'forks', 'archived', 'template'] as const;
const sorts = ['updated', 'stars', 'name', 'size'] as const;

export function RepoListPage() {
    const navigate = useNavigate();
    const { token } = useAuthStore();
    const { repos, setRepos, filter, setFilter, sort, setSort, search, setSearch, isLoading, setLoading } = useRepoStore();
    const [newRepoModal, setNewRepoModal] = useState(false);
    const [newRepoName, setNewRepoName] = useState('');
    const [newRepoDesc, setNewRepoDesc] = useState('');
    const [newRepoPrivate, setNewRepoPrivate] = useState(false);
    const [createReadme, setCreateReadme] = useState(false);
    const [readmeContent, setReadmeContent] = useState('');
    const [selectedRepos, setSelectedRepos] = useState<Set<number>>(new Set());

    useEffect(() => {
        if (token) loadRepos();
    }, [token]);

    const loadRepos = async () => {
        if (!token) return;
        setLoading(true);
        try {
            const data = await fetchRepos(token, 1, 100);
            setRepos(data as any);
        } catch (err: any) {
            showToast({ type: 'error', title: 'Failed to load repos', message: err.message });
        }
    };

    const handleCreateRepo = async () => {
        if (!token || !newRepoName) return;
        try {
            const repo = await createRepo(token, newRepoName, newRepoPrivate, newRepoDesc);

            if (createReadme) {
                const { Octokit } = await import('@octokit/rest');
                const octokit = new Octokit({ auth: token });
                const [owner] = repo.full_name.split('/');
                await octokit.repos.createOrUpdateFileContents({
                    owner,
                    repo: repo.name, // Use name from response
                    path: 'README.md',
                    message: 'initial commit with README',
                    content: btoa(readmeContent || `# ${repo.name}\n\n${newRepoDesc || ''}`),
                });
            }

            showToast({ type: 'success', title: 'Repo Created', message: `${newRepoName} created successfully` });
            setNewRepoModal(false);
            setNewRepoName('');
            setNewRepoDesc('');
            setCreateReadme(false);
            setReadmeContent('');
            loadRepos();
        } catch (err: any) {
            showToast({ type: 'error', title: 'Failed', message: err.message });
        }
    };

    // Filter & sort repos
    const filteredRepos = repos
        .filter((repo) => {
            if (search && !repo.name.toLowerCase().includes(search.toLowerCase())) return false;
            switch (filter) {
                case 'public': return !repo.private;
                case 'private': return repo.private;
                case 'forks': return repo.fork;
                case 'archived': return repo.archived;
                case 'template': return repo.is_template;
                default: return true;
            }
        })
        .sort((a, b) => {
            switch (sort) {
                case 'stars': return b.stargazers_count - a.stargazers_count;
                case 'name': return a.name.localeCompare(b.name);
                default: return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
            }
        });

    return (
        <div className="h-full overflow-y-auto p-6 space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h1 className="font-heading text-2xl uppercase">Repositories</h1>
                <NeuButton variant="green" icon={<Plus size={16} />} onClick={() => setNewRepoModal(true)}>
                    New Repo
                </NeuButton>
            </div>

            {/* Search & Filters */}
            <div className="flex gap-3 items-end">
                <div className="flex-1">
                    <NeuInput
                        placeholder="Search repositories..."
                        icon={<Search size={14} />}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex gap-1">
                    {filters.map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={cn(
                                'px-3 py-2 text-xs font-mono uppercase border-2 border-[var(--border)] transition-all',
                                filter === f
                                    ? 'bg-[var(--text-primary)] text-[var(--bg-card)]'
                                    : 'bg-[var(--bg-card)] hover:bg-[var(--accent-yellow)]'
                            )}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {/* Sort bar */}
            <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-[var(--text-secondary)] uppercase">Sort:</span>
                {sorts.map((s) => (
                    <button
                        key={s}
                        onClick={() => setSort(s)}
                        className={cn(
                            'px-2 py-1 text-[10px] font-mono uppercase border border-[var(--border)] transition-all',
                            sort === s ? 'bg-[var(--accent-yellow)]' : 'hover:bg-[var(--accent-yellow)]/30'
                        )}
                    >
                        {s}
                    </button>
                ))}
                <span className="font-mono text-xs text-[var(--text-secondary)] ml-auto">
                    {filteredRepos.length} repos
                </span>
            </div>

            {/* Repo list */}
            {isLoading ? (
                <div className="grid grid-cols-1 gap-3">
                    {[...Array(6)].map((_, i) => <NeuSkeletonCard key={i} />)}
                </div>
            ) : filteredRepos.length === 0 ? (
                <NeuCard padding="lg" hover={false} className="text-center">
                    <p className="font-heading text-lg mb-2">NO REPOS FOUND</p>
                    <p className="font-body text-sm text-[var(--text-secondary)]">
                        {search ? 'Try a different search query' : 'Create your first repo!'}
                    </p>
                </NeuCard>
            ) : (
                <div className="grid grid-cols-1 gap-3">
                    {filteredRepos.map((repo) => (
                        <NeuCard
                            key={repo.id}
                            padding="md"
                            className="cursor-pointer"
                            onClick={() => navigate(`/repos/${repo.full_name}`)}
                        >
                            <div className="flex items-center gap-4">
                                {/* Checkbox */}
                                <input
                                    type="checkbox"
                                    checked={selectedRepos.has(repo.id)}
                                    onChange={(e) => {
                                        e.stopPropagation();
                                        const next = new Set(selectedRepos);
                                        next.has(repo.id) ? next.delete(repo.id) : next.add(repo.id);
                                        setSelectedRepos(next);
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                    className="w-4 h-4 border-2 border-[var(--border)] accent-[var(--accent-yellow)] cursor-pointer"
                                />

                                {/* Repo info */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-heading text-sm">{repo.name}</span>
                                        <NeuBadge color={repo.private ? 'pink' : 'green'} className="text-[8px] text-black">
                                            {repo.private ? <><Lock size={8} /> Private</> : <><Globe size={8} /> Public</>}
                                        </NeuBadge>
                                        {repo.fork && <NeuBadge className="text-[8px] text-black">Fork</NeuBadge>}
                                        {repo.archived && <NeuBadge color="red" className="text-[8px] text-black">Archived</NeuBadge>}
                                    </div>
                                    {repo.description && (
                                        <p className="font-body text-xs text-[var(--text-secondary)] truncate">{repo.description}</p>
                                    )}
                                </div>

                                {/* Stats */}
                                <div className="flex items-center gap-4 text-[var(--text-secondary)] flex-shrink-0">
                                    {repo.language && (
                                        <span className="flex items-center gap-1 text-xs font-mono text-black">
                                            <span
                                                className="w-3 h-3 border-2 border-[var(--border)] rounded-full"
                                                style={{ backgroundColor: getLanguageColor(repo.language) }}
                                            />
                                            {repo.language}
                                        </span>
                                    )}
                                    <span className="flex items-center gap-1 text-xs font-mono text-black">
                                        <Star size={12} /> {formatNumber(repo.stargazers_count)}
                                    </span>
                                    <span className="flex items-center gap-1 text-xs font-mono text-black">
                                        <GitFork size={12} /> {formatNumber(repo.forks_count)}
                                    </span>
                                    <span className="text-[10px] font-mono text-black/60">{timeAgo(repo.updated_at)}</span>
                                </div>
                            </div>
                        </NeuCard>
                    ))}
                </div>
            )}

            {/* New Repo Modal */}
            <NeuModal isOpen={newRepoModal} onClose={() => setNewRepoModal(false)} title="Create New Repository">
                <div className="space-y-4">
                    <NeuInput
                        label="Repository Name"
                        placeholder="my-awesome-project"
                        value={newRepoName}
                        onChange={(e) => setNewRepoName(e.target.value)}
                    />
                    <NeuInput
                        label="Description"
                        placeholder="A brief description..."
                        value={newRepoDesc}
                        onChange={(e) => setNewRepoDesc(e.target.value)}
                    />
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setNewRepoPrivate(false)}
                            className={cn(
                                'flex-1 p-3 border-2 border-[var(--border)] text-left transition-all',
                                !newRepoPrivate ? 'bg-[var(--accent-green)] text-black' : 'bg-[var(--bg-card)]'
                            )}
                        >
                            <Globe size={16} className="text-black" />
                            <p className="font-heading text-xs mt-1 text-black uppercase">Public</p>
                        </button>
                        <button
                            onClick={() => setNewRepoPrivate(true)}
                            className={cn(
                                'flex-1 p-3 border-2 border-[var(--border)] text-left transition-all',
                                newRepoPrivate ? 'bg-[var(--accent-pink)] text-black' : 'bg-[var(--bg-card)]'
                            )}
                        >
                            <Lock size={16} className="text-black" />
                            <p className="font-heading text-xs mt-1 text-black uppercase">Private</p>
                        </button>
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center gap-2 px-1">
                            <input
                                type="checkbox"
                                id="initReadme"
                                checked={createReadme}
                                onChange={(e) => {
                                    setCreateReadme(e.target.checked);
                                    if (e.target.checked && !readmeContent) {
                                        setReadmeContent(`# ${newRepoName}\n\n${newRepoDesc}`);
                                    }
                                }}
                                className="w-4 h-4 border-2 border-[var(--border)] accent-[var(--accent-green)] cursor-pointer"
                            />
                            <label htmlFor="initReadme" className="font-heading text-[10px] uppercase cursor-pointer">
                                Initialize with README.md
                            </label>
                        </div>

                        {createReadme && (
                            <div className="animate-in fade-in slide-in-from-top-2 duration-200">
                                <p className="font-body text-[10px] uppercase mb-1 px-1">README Content</p>
                                <textarea
                                    className="neu-input w-full min-h-[100px] text-xs font-mono p-3 bg-white resize-none"
                                    placeholder="Enter README content..."
                                    value={readmeContent}
                                    onChange={(e) => setReadmeContent(e.target.value)}
                                />
                            </div>
                        )}
                    </div>

                    <NeuButton variant="green" className="w-full" onClick={handleCreateRepo}>
                        CREATE REPOSITORY
                    </NeuButton>
                </div>
            </NeuModal>
        </div>
    );
}
