import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { NeuCard } from '../../components/ui/NeuCard';
import { NeuButton } from '../../components/ui/NeuButton';
import { NeuTabs } from '../../components/ui/NeuTabs';
import { NeuBadge } from '../../components/ui/NeuBadge';
import { NeuSkeletonCard } from '../../components/ui/NeuSkeleton';
import { showToast } from '../../components/ui/NeuToast';
import { NeuConfirmModal } from '../../components/ui/NeuConfirmModal';
import { fetchRepoDetails, fetchRepoContents, fetchRepoBranches, fetchRepoCommits, starRepo, unstarRepo, forkRepo } from '../../lib/octokit';
import { getLanguageColor, timeAgo, formatNumber, copyToClipboard } from '../../lib/utils';
import { Star, GitFork, Eye, Code, CircleDot, GitPullRequest, Zap, LayoutGrid, BookOpen, Settings, BarChart2, ArrowLeft, Copy, Download, Lock, Globe, GitBranch, MoreVertical, Trash2 } from 'lucide-react';

const repoTabs = [
    { id: 'code', label: 'CODE', icon: <Code size={14} /> },
    { id: 'issues', label: 'ISSUES', icon: <CircleDot size={14} /> },
    { id: 'pulls', label: 'PULL REQUESTS', icon: <GitPullRequest size={14} /> },
    { id: 'actions', label: 'ACTIONS', icon: <Zap size={14} /> },
    { id: 'projects', label: 'PROJECTS', icon: <LayoutGrid size={14} /> },
    { id: 'wiki', label: 'WIKI', icon: <BookOpen size={14} /> },
    { id: 'settings', label: 'SETTINGS', icon: <Settings size={14} /> },
    { id: 'insights', label: 'INSIGHTS', icon: <BarChart2 size={14} /> },
];

export function RepoDetailPage() {
    const { '*': fullName } = useParams();
    const navigate = useNavigate();
    const { token } = useAuthStore();
    const [repo, setRepo] = useState<any>(null);
    const [activeTab, setActiveTab] = useState('code');
    const [loading, setLoading] = useState(true);
    const [contents, setContents] = useState<any[]>([]);
    const [branches, setBranches] = useState<any[]>([]);
    const [selectedBranch, setSelectedBranch] = useState('');
    const [commits, setCommits] = useState<any[]>([]);
    const [starred, setStarred] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<any>(null);

    const [owner, repoName] = (fullName || '').split('/');

    useEffect(() => {
        if (token && owner && repoName) loadRepo();
    }, [token, fullName]);

    // Re-fetch contents and commits when branch changes
    useEffect(() => {
        if (token && owner && repoName && selectedBranch && !loading) {
            refreshBranchData();
        }
    }, [selectedBranch]);

    const refreshBranchData = async () => {
        // Use a background refresh to avoid "shock" of disappearing files
        try {
            const [contentsData, commitsData] = await Promise.all([
                fetchRepoContents(token!, owner, repoName, '', selectedBranch),
                fetchRepoCommits(token!, owner, repoName, selectedBranch),
            ]);
            setContents(Array.isArray(contentsData) ? contentsData : [contentsData]);
            setCommits(commitsData);
        } catch (err: any) {
            console.error('Failed to refresh branch data:', err);
        }
    };

    const loadRepo = async () => {
        if (!token) return;
        setLoading(true);
        try {
            const [repoData, branchData] = await Promise.all([
                fetchRepoDetails(token, owner, repoName),
                fetchRepoBranches(token, owner, repoName),
            ]);
            setRepo(repoData);
            setBranches(branchData);
            setSelectedBranch(repoData.default_branch);

            const [contentsData, commitsData] = await Promise.all([
                fetchRepoContents(token, owner, repoName, '', repoData.default_branch),
                fetchRepoCommits(token, owner, repoName, repoData.default_branch),
            ]);
            setContents(Array.isArray(contentsData) ? contentsData : [contentsData]);
            setCommits(commitsData);
        } catch (err: any) {
            showToast({ type: 'error', title: 'Failed', message: err.message });
        } finally {
            setLoading(false);
        }
    };

    const handleStar = async () => {
        if (!token || !repo) return;
        try {
            if (starred) {
                await unstarRepo(token, owner, repoName);
                setStarred(false);
                showToast({ type: 'info', title: 'Unstarred', message: repo.full_name });
            } else {
                await starRepo(token, owner, repoName);
                setStarred(true);
                showToast({ type: 'success', title: 'Starred!', message: repo.full_name });
            }
        } catch (err: any) {
            showToast({ type: 'error', title: 'Failed', message: err.message });
        }
    };

    const handleDeleteFile = (item: any) => {
        setItemToDelete(item);
        setIsDeleteModalOpen(true);
    };

    const confirmDeleteFile = async () => {
        if (!token || !repo || !itemToDelete) return;

        try {
            const { Octokit } = await import('@octokit/rest');
            const octokit = new Octokit({ auth: token });

            await octokit.repos.deleteFile({
                owner,
                repo: repoName,
                path: itemToDelete.path,
                message: `Delete ${itemToDelete.name} via myGit`,
                sha: itemToDelete.sha,
                branch: selectedBranch,
            });

            // Immediate local update to fix "ghost" items
            const deletedSha = itemToDelete.sha;
            setContents(prev => prev.filter((i: any) => i.sha !== deletedSha));

            showToast({ type: 'success', title: 'Deleted', message: `${itemToDelete.name} has been deleted` });

            // Reload contents from API after a delay to ensure GitHub indexing caught up,
            // but don't show a loading spinner to avoid "shock"
            setTimeout(async () => {
                const contentsData = await fetchRepoContents(token, owner, repoName, '', selectedBranch);
                setContents(prev => {
                    // Update list but keep the local filter if API still returns the deleted file
                    const newData = Array.isArray(contentsData) ? contentsData : [contentsData];
                    return newData.filter((i: any) => i.sha !== deletedSha);
                });
            }, 1500);
        } catch (err: any) {
            showToast({ type: 'error', title: 'Delete failed', message: err.message });
        } finally {
            setItemToDelete(null);
        }
    };

    const handleFork = async () => {
        if (!token) return;
        try {
            await forkRepo(token, owner, repoName);
            showToast({ type: 'success', title: 'Forked!', message: `${repo.full_name} has been forked` });
        } catch (err: any) {
            showToast({ type: 'error', title: 'Fork failed', message: err.message });
        }
    };

    const handleClone = async () => {
        if (!repo || !window.electronAPI) return;
        const dir = await window.electronAPI.selectDirectory();
        if (!dir) return;
        try {
            showToast({ type: 'info', title: 'Cloning...', message: `Cloning to ${dir}` });
            const result = await window.electronAPI.gitClone(repo.clone_url, `${dir}/${repo.name}`);
            if (result.success) {
                showToast({ type: 'success', title: 'Cloned!', message: `Repository cloned to ${dir}/${repo.name}` });
            } else {
                showToast({ type: 'error', title: 'Clone failed', message: result.error });
            }
        } catch (err: any) {
            showToast({ type: 'error', title: 'Clone failed', message: err.message });
        }
    };

    if (loading) {
        return (
            <div className="p-6 space-y-4">
                <NeuSkeletonCard />
                <NeuSkeletonCard />
                <NeuSkeletonCard />
            </div>
        );
    }

    if (!repo) {
        return (
            <div className="p-6 text-center">
                <p className="font-heading text-lg">REPO NOT FOUND</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col">
            {/* Repo header */}
            <div className="p-4 border-b-3 border-[var(--border)] bg-[var(--bg-card)]">
                <div className="flex items-center gap-3 mb-3">
                    <button onClick={() => navigate('/repos')} className="hover:text-[var(--accent-blue)]">
                        <ArrowLeft size={18} />
                    </button>
                    <NeuBadge color={repo.private ? 'pink' : 'green'} className="text-[8px] text-black">
                        {repo.private ? <><Lock size={8} /> Private</> : <><Globe size={8} /> Public</>}
                    </NeuBadge>
                    <h1 className="font-heading text-lg">
                        <span className="text-[var(--text-secondary)]">{owner}/</span>{repoName}
                    </h1>
                </div>

                {repo.description && (
                    <p className="font-body text-sm text-[var(--text-secondary)] mb-3">{repo.description}</p>
                )}

                <div className="flex items-center gap-2 flex-wrap">
                    <NeuButton size="sm" onClick={handleStar} icon={<Star size={14} fill={starred ? 'currentColor' : 'none'} />}>
                        {starred ? 'Starred' : 'Star'} · {formatNumber(repo.stargazers_count)}
                    </NeuButton>
                    <NeuButton size="sm" onClick={handleFork} icon={<GitFork size={14} />}>
                        Fork · {formatNumber(repo.forks_count)}
                    </NeuButton>
                    <NeuButton size="sm" icon={<Eye size={14} />}>
                        Watch · {formatNumber(repo.watchers_count)}
                    </NeuButton>
                    <NeuButton size="sm" variant="green" onClick={handleClone} icon={<Download size={14} />}>
                        Clone Locally
                    </NeuButton>

                    {/* Branch selector */}
                    <div className="ml-auto flex items-center gap-2">
                        <GitBranch size={14} />
                        <select
                            value={selectedBranch}
                            onChange={(e) => setSelectedBranch(e.target.value)}
                            className="neu-input py-1 px-2 text-xs w-40"
                        >
                            {branches.map((b: any) => (
                                <option key={b.name} value={b.name}>{b.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Tab bar */}
            <NeuTabs tabs={repoTabs} activeTab={activeTab} onTabChange={setActiveTab} />

            {/* Tab content */}
            <div className="flex-1 overflow-y-auto p-4">
                {activeTab === 'code' && (
                    <div className="space-y-4">
                        {/* Clone URLs */}
                        <NeuCard padding="sm" hover={false}>
                            <div className="flex gap-2">
                                {['HTTPS', 'SSH', 'CLI'].map((type) => {
                                    const urls: Record<string, string> = {
                                        HTTPS: repo.clone_url,
                                        SSH: repo.ssh_url,
                                        CLI: `gh repo clone ${repo.full_name}`,
                                    };
                                    return (
                                        <div key={type} className="flex-1">
                                            <p className="font-mono text-[10px] mb-1 uppercase">{type}</p>
                                            <div className="flex">
                                                <input
                                                    readOnly
                                                    value={urls[type]}
                                                    className="neu-input text-[10px] py-1 flex-1"
                                                />
                                                <button
                                                    onClick={() => { copyToClipboard(urls[type]); showToast({ type: 'success', title: 'Copied!' }); }}
                                                    className="p-1.5 border-2 border-l-0 border-[var(--border)] hover:bg-[var(--accent-yellow)]"
                                                >
                                                    <Copy size={12} />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </NeuCard>

                        {/* File tree */}
                        <NeuCard padding="none" hover={false}>
                            <div className="divide-y-2 divide-[var(--border)]">
                                {contents
                                    .sort((a: any, b: any) => (a.type === 'dir' ? -1 : 1))
                                    .map((item: any) => (
                                        <div key={item.sha} className="flex items-center gap-3 px-4 py-2 hover:bg-[var(--accent-yellow)]/5 group">
                                            <span className="text-xs">
                                                {item.type === 'dir' ? '📁' : '📄'}
                                            </span>
                                            <span className="font-mono text-sm flex-1">{item.name}</span>

                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleDeleteFile(item)}
                                                    className="p-1 px-2 hover:bg-[var(--accent-red)] hover:text-white border-2 border-black shadow-[2px_2px_0px_black] active:shadow-none active:translate-x-[1px] active:translate-y-[1px] transition-all bg-white"
                                                    title="Delete Permanently"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>

                                            <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                                                {item.size ? `${(item.size / 1024).toFixed(1)} KB` : ''}
                                            </span>
                                        </div>
                                    ))}
                            </div>
                        </NeuCard>

                        {/* Recent commits */}
                        <div>
                            <h3 className="font-heading text-sm uppercase mb-2">Recent Commits</h3>
                            <NeuCard padding="none" hover={false}>
                                <div className="divide-y-2 divide-[var(--border)]">
                                    {commits.slice(0, 10).map((commit: any) => (
                                        <div key={commit.sha} className="flex items-center gap-3 px-4 py-2 hover:bg-[var(--accent-yellow)]/5">
                                            <img
                                                src={commit.author?.avatar_url || commit.committer?.avatar_url}
                                                alt=""
                                                className="w-5 h-5 border border-[var(--border)]"
                                            />
                                            <span className="font-body text-xs flex-1 truncate">{commit.commit.message}</span>
                                            <button
                                                onClick={() => { copyToClipboard(commit.sha.slice(0, 7)); showToast({ type: 'success', title: 'SHA Copied!' }); }}
                                                className="font-mono text-[10px] text-[var(--accent-blue)] hover:underline flex items-center gap-1"
                                            >
                                                {commit.sha.slice(0, 7)} <Copy size={10} />
                                            </button>
                                            <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                                                {timeAgo(commit.commit.author.date)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </NeuCard>
                        </div>
                    </div>
                )}

                {activeTab === 'issues' && <PlaceholderTab name="Issues" />}
                {activeTab === 'pulls' && <PlaceholderTab name="Pull Requests" />}
                {activeTab === 'actions' && <PlaceholderTab name="Actions" />}
                {activeTab === 'projects' && <PlaceholderTab name="Projects" />}
                {activeTab === 'wiki' && <PlaceholderTab name="Wiki" />}
                {activeTab === 'settings' && <PlaceholderTab name="Settings" />}
                {activeTab === 'insights' && <PlaceholderTab name="Insights" />}
            </div>

            <NeuConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDeleteFile}
                title="Dangerous Action"
                message={`Are you sure you want to permanently delete "${itemToDelete?.name}"? This action will commit the deletion directly to GitHub.`}
                variant="danger"
                confirmText="Delete Permanently"
            />
        </div>
    );
}

function PlaceholderTab({ name }: { name: string }) {
    return (
        <NeuCard padding="lg" hover={false} className="text-center">
            <p className="font-heading text-lg uppercase">{name}</p>
            <p className="font-body text-sm text-[var(--text-secondary)] mt-2">
                This section is under development. Full {name.toLowerCase()} management coming soon.
            </p>
        </NeuCard>
    );
}
