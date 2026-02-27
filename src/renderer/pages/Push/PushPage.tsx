import React, { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../../store/authStore';
import { NeuCard } from '../../components/ui/NeuCard';
import { NeuButton } from '../../components/ui/NeuButton';
import { NeuInput, NeuTextarea } from '../../components/ui/NeuInput';
import { NeuBadge } from '../../components/ui/NeuBadge';
import { showToast } from '../../components/ui/NeuToast';
import { fetchRepos, fetchRepoBranches, createRepo } from '../../lib/octokit';
import { cn } from '../../lib/utils';
import {
    Upload, FolderOpen, GitBranch, FileText,
    CheckCircle, AlertCircle, Plus
} from 'lucide-react';

type PushStep = 'select' | 'configure' | 'pushing' | 'done' | 'error';

export function PushPage() {
    const { token, user } = useAuthStore();
    const [step, setStep] = useState<PushStep>('select');
    const [repos, setRepos] = useState<any[]>([]);
    const [branches, setBranches] = useState<any[]>([]);
    const [selectedRepo, setSelectedRepo] = useState('');
    const [selectedBranch, setSelectedBranch] = useState('main');
    const [localPath, setLocalPath] = useState('');
    const [commitMessage, setCommitMessage] = useState('committed via myGit');
    const [pushProgress, setPushProgress] = useState(0);
    const [pushLog, setPushLog] = useState<string[]>([]);
    const [newRepoMode, setNewRepoMode] = useState(false);
    const [newRepoName, setNewRepoName] = useState('');
    const [newRepoPrivate, setNewRepoPrivate] = useState(false);
    const [isFreshRepo, setIsFreshRepo] = useState(false);
    const [pathSize, setPathSize] = useState<number | null>(null);

    // Branch creation
    const [isCreatingBranch, setIsCreatingBranch] = useState(false);
    const [customBranchName, setCustomBranchName] = useState('');

    // README options
    const [createReadme, setCreateReadme] = useState(false);
    const [readmeContent, setReadmeContent] = useState('');

    // Validation
    const [showValidation, setShowValidation] = useState(false);
    const commitRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (localPath && window.electronAPI) {
            window.electronAPI.getPathSize(localPath).then(setPathSize);
        } else {
            setPathSize(null);
        }
    }, [localPath]);

    const formatSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    useEffect(() => {
        if (token) loadRepos();
    }, [token]);

    useEffect(() => {
        if (selectedRepo && token && !newRepoMode) loadBranches();
    }, [selectedRepo, token, newRepoMode]);

    const loadRepos = async () => {
        if (!token) return;
        try {
            const data = await fetchRepos(token, 1, 100);
            setRepos(data);
        } catch (err: any) {
            showToast({ type: 'error', title: 'Failed', message: err.message });
        }
    };

    const loadBranches = async () => {
        if (!token || !selectedRepo) return;
        try {
            const [owner, repo] = selectedRepo.split('/');
            const data = await fetchRepoBranches(token, owner, repo);
            setBranches(data);
            if (data.length > 0 && !isCreatingBranch) setSelectedBranch(data[0].name);
        } catch (err: any) {
            setBranches([]);
        }
    };

    const handleBrowse = async () => {
        if (!window.electronAPI) return;
        const dir = await window.electronAPI.selectDirectory();
        if (dir) setLocalPath(dir);
    };

    const handleBrowseFile = async () => {
        if (!window.electronAPI) return;
        const file = await window.electronAPI.selectFile();
        if (file) setLocalPath(file);
    };

    const addLog = (msg: string) => {
        setPushLog((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
    };

    const handlePush = async () => {
        const finalBranch = isCreatingBranch ? customBranchName : selectedBranch;

        // Validation check
        if (!localPath || (!selectedRepo && !newRepoName) || !commitMessage || !finalBranch) {
            setShowValidation(true);
            if (!commitMessage) {
                commitRef.current?.scrollIntoView({ behavior: 'smooth' });
            }
            showToast({ type: 'warning', title: 'Missing Fields', message: 'Please fill in all required fields.' });
            return;
        }

        setStep('pushing');
        setPushLog([]);
        setPushProgress(0);

        try {
            let targetRepoUrl = '';
            let repoFullName = '';

            if (newRepoMode) {
                addLog('Creating repository on GitHub...');
                setPushProgress(10);
                const repo = await createRepo(token!, newRepoName, newRepoPrivate);
                targetRepoUrl = repo.clone_url;
                repoFullName = repo.full_name;
                addLog(`Repository ${repo.full_name} created`);
                setPushProgress(20);
            } else {
                repoFullName = selectedRepo;
                const foundRepo = repos.find(r => r.full_name === selectedRepo);
                targetRepoUrl = foundRepo?.clone_url || `https://github.com/${selectedRepo}.git`;
                addLog(`Targeting existing repository: ${selectedRepo}`);
                setPushProgress(10);
            }

            // README creation if requested
            if (createReadme && readmeContent) {
                addLog('Creating README.md...');
                const readmePath = `${localPath}/README.md`;
                const writeResult = await window.electronAPI!.writeFile(readmePath, readmeContent);
                if (writeResult.success) {
                    addLog('README.md created successfully');
                } else {
                    addLog(`Warning: Could not create README.md: ${writeResult.error}`);
                }
            }

            // Check if directory is a git repo
            addLog('Checking local directory...');
            setPushProgress(30);
            let isRepo = false;
            try {
                const statusResult = await window.electronAPI!.gitStatus(localPath);
                isRepo = statusResult.success;
            } catch (e) {
                isRepo = false;
            }

            if (!isRepo) {
                addLog('Directory is not a git repository. Initializing...');
                await window.electronAPI!.gitInit(localPath);
                addLog('Local git initialized');

                addLog('Adding remote origin...');
                await window.electronAPI!.gitAddRemote(localPath, 'origin', targetRepoUrl);
                addLog('Remote origin added');

                // Add default .gitignore if not present
                const gitignorePath = `${localPath}/.gitignore`;
                const defaultGitignore = "node_modules/\ndist/\nbuild/\n.env\n.DS_Store\n";
                await window.electronAPI!.writeFile(gitignorePath, defaultGitignore);
                addLog('Default .gitignore created');
            } else {
                addLog('Local git repository detected');
                // Ensure remote matches or add if missing
                try {
                    await window.electronAPI!.gitAddRemote(localPath, 'origin', targetRepoUrl);
                    addLog('Remote origin added');
                } catch (e) {
                    // addLog('Remote origin already exists or skipped');
                }
            }
            setPushProgress(40);

            // BRANCH MANAGEMENT
            addLog(`Ensuring branch "${finalBranch}" exists locally...`);
            const branchesResult = await window.electronAPI!.gitBranches(localPath);
            const localBranches = branchesResult.data?.all || [];

            if (isFreshRepo || !localBranches.includes(finalBranch)) {
                addLog(`Creating/Switching to branch "${finalBranch}"...`);
                try {
                    await window.electronAPI!.gitCreateBranch(localPath, finalBranch);
                } catch (e) {
                    await window.electronAPI!.gitCheckout(localPath, finalBranch);
                }
            } else {
                addLog(`Switching to existing branch "${finalBranch}"...`);
                await window.electronAPI!.gitCheckout(localPath, finalBranch);
            }
            setPushProgress(50);

            addLog('Staging all files...');
            await window.electronAPI!.gitAdd(localPath, ['.']);
            setPushProgress(60);

            addLog(`Committing changes: "${commitMessage}"...`);
            await window.electronAPI!.gitCommit(localPath, commitMessage);
            setPushProgress(80);

            addLog(`Pushing to ${repoFullName}@${finalBranch}...`);
            const pushResult = await window.electronAPI!.gitPush(localPath, finalBranch);

            if (pushResult.success) {
                setPushProgress(100);
                addLog('Push successful!');
                setStep('done');
                showToast({ type: 'success', title: 'Pushed Successfully!', message: `Your code is now on ${repoFullName}` });
            } else {
                throw new Error(pushResult.error || 'Git push failed');
            }

        } catch (err: any) {
            addLog(`Error: ${err.message}`);

            if (!newRepoMode) {
                addLog('Attempting auto-rollback (git pull to sync)...');
                try {
                    await window.electronAPI!.gitPull(localPath, finalBranch);
                    addLog('Pulled latest changes. You can now try pushing again.');
                } catch (pullErr) {
                    addLog('Auto-rollback failed. Manual synchronization required.');
                }
            }

            setStep('error');
            showToast({ type: 'error', title: 'Push Failed', message: err.message });
        }
    };

    const resetForm = () => {
        setStep('select');
        setPushProgress(0);
        setPushLog([]);
        setCommitMessage('');
        setLocalPath('');
        setShowValidation(false);
        setIsCreatingBranch(false);
        setCustomBranchName('');
    };

    return (
        <div className="h-full overflow-y-auto p-6 space-y-6">
            <div className="flex items-center gap-3">
                <h1 className="font-heading text-2xl uppercase">Push</h1>
                <NeuBadge color="yellow" className="text-[9px]">DEPLOY YOUR CODE</NeuBadge>
                {/* REQUIRED badge fix */}
                {showValidation && (!localPath || !commitMessage) && (
                    <NeuBadge color="pink" className="text-[9px] text-black">REQUIRED FIELDS MISSING</NeuBadge>
                )}
            </div>

            {/* Step indicator */}
            <div className="flex items-center gap-2">
                {['select', 'configure', 'pushing', 'done'].map((s, i) => (
                    <React.Fragment key={s}>
                        <div className={cn(
                            'w-8 h-8 border-2 border-[var(--border)] flex items-center justify-center text-xs font-heading',
                            step === s ? 'bg-[var(--accent-yellow)]' :
                                ['select', 'configure', 'pushing', 'done'].indexOf(step) > i ? 'bg-[var(--accent-green)]' :
                                    'bg-[var(--bg-card)]'
                        )}>
                            {i + 1}
                        </div>
                        {i < 3 && <div className="flex-1 h-0.5 bg-[var(--border)]" />}
                    </React.Fragment>
                ))}
            </div>

            {/* STEP 1: Select folder/repo */}
            {(step === 'select' || step === 'configure') && (
                <div className="space-y-4">
                    {/* Source folder */}
                    <NeuCard padding="md" hover={false}>
                        <h3 className="font-heading text-sm uppercase mb-3 flex items-center justify-between">
                            <div className="flex items-center gap-2"><FolderOpen size={16} /> Source Folder / File</div>
                            {pathSize !== null && <span className="font-mono text-[10px] bg-[var(--accent-yellow)] px-2 py-0.5 border border-[var(--border)]">{formatSize(pathSize)}</span>}
                        </h3>
                        <div className="flex gap-2">
                            <NeuInput
                                placeholder="Select folder or file to push..."
                                value={localPath}
                                onChange={(e) => setLocalPath(e.target.value)}
                                className={cn("flex-1", showValidation && !localPath && "border-[var(--accent-red)]")}
                            />
                            <NeuButton size="sm" onClick={handleBrowse} icon={<FolderOpen size={14} />}>
                                Folder
                            </NeuButton>
                            <NeuButton size="sm" variant="blue" onClick={handleBrowseFile} icon={<FileText size={14} />}>
                                File
                            </NeuButton>
                        </div>
                        {showValidation && !localPath && <p className="text-[10px] text-black bg-[var(--accent-pink)] p-1 inline-block mt-1 font-mono">Location is required</p>}
                    </NeuCard>

                    {/* Repo selection */}
                    <NeuCard padding="md" hover={false}>
                        <h3 className="font-heading text-sm uppercase mb-3 flex items-center gap-2">
                            <Upload size={16} /> Target Repository
                        </h3>

                        {/* Toggle: existing vs new */}
                        <div className="flex gap-2 mb-4">
                            <button
                                onClick={() => setNewRepoMode(false)}
                                className={cn(
                                    'flex-1 py-2 border-2 border-[var(--border)] font-heading text-xs uppercase',
                                    !newRepoMode ? 'bg-[var(--accent-yellow)]' : 'bg-[var(--bg-card)]'
                                )}
                            >
                                Existing Repo
                            </button>
                            <button
                                onClick={() => setNewRepoMode(true)}
                                className={cn(
                                    'flex-1 py-2 border-2 border-[var(--border)] font-heading text-xs uppercase',
                                    newRepoMode ? 'bg-[var(--accent-green)]' : 'bg-[var(--bg-card)]'
                                )}
                            >
                                + New Repo
                            </button>
                        </div>

                        {newRepoMode ? (
                            <div className="space-y-4">
                                <NeuInput
                                    label="Repository Name"
                                    placeholder="my-awesome-project"
                                    value={newRepoName}
                                    onChange={(e) => setNewRepoName(e.target.value)}
                                    error={showValidation && !newRepoName ? "Repository name is required" : ""}
                                />
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setNewRepoPrivate(false)}
                                        className={cn(
                                            'flex-1 py-2 border-2 border-[var(--border)] text-xs font-heading',
                                            !newRepoPrivate ? 'bg-[var(--accent-green)]' : ''
                                        )}
                                    >
                                        🌐 Public
                                    </button>
                                    <button
                                        onClick={() => setNewRepoPrivate(true)}
                                        className={cn(
                                            'flex-1 py-2 border-2 border-[var(--border)] text-xs font-heading',
                                            newRepoPrivate ? 'bg-[var(--accent-pink)] text-black' : ''
                                        )}
                                    >
                                        🔒 Private
                                    </button>
                                </div>

                                {/* README Options */}
                                <div className="pt-2 border-t border-[var(--border)]">
                                    <div className="flex items-center gap-2 mb-2">
                                        <input
                                            type="checkbox"
                                            id="createReadme"
                                            checked={createReadme}
                                            onChange={(e) => setCreateReadme(e.target.checked)}
                                            className="w-4 h-4 accent-[var(--accent-green)] border-2 border-[var(--border)] cursor-pointer"
                                        />
                                        <label htmlFor="createReadme" className="font-heading text-[10px] uppercase cursor-pointer">Initialize with README.md</label>
                                    </div>
                                    {createReadme && (
                                        <NeuTextarea
                                            placeholder="# Project Name&#10;Describe your project here..."
                                            value={readmeContent}
                                            onChange={(e) => setReadmeContent(e.target.value)}
                                            rows={4}
                                            className="text-xs"
                                        />
                                    )}
                                </div>

                                {/* Branch setup for new repo */}
                                <div className="pt-2 border-t border-[var(--border)]">
                                    <p className="font-heading text-[10px] uppercase mb-2">Target Branch</p>
                                    <NeuInput
                                        placeholder="main"
                                        value={selectedBranch}
                                        onChange={(e) => setSelectedBranch(e.target.value)}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                <select
                                    value={selectedRepo}
                                    onChange={(e) => setSelectedRepo(e.target.value)}
                                    className={cn("neu-input text-sm", showValidation && !selectedRepo && "border-[var(--accent-red)]")}
                                >
                                    <option value="">Select a repository...</option>
                                    {repos.map((r) => (
                                        <option key={r.id} value={r.full_name}>
                                            {r.private ? '🔒' : '🌐'} {r.full_name}
                                        </option>
                                    ))}
                                </select>
                                {showValidation && !selectedRepo && <p className="text-[10px] text-black bg-[var(--accent-pink)] p-1 inline-block font-mono ml-1 uppercase">Target repository is required</p>}

                                {/* Branch selector with Plus icon */}
                                <div className="flex flex-col gap-2 pt-2">
                                    <div className="flex items-center gap-2 mb-1">
                                        <input
                                            type="checkbox"
                                            id="isFresh"
                                            checked={isFreshRepo}
                                            onChange={(e) => setIsFreshRepo(e.target.checked)}
                                            className="w-4 h-4 accent-[var(--accent-green)] border-2 border-[var(--border)] cursor-pointer"
                                        />
                                        <label htmlFor="isFresh" className="font-heading text-[10px] uppercase cursor-pointer text-black">
                                            Is it freshly created repo? (No commits yet)
                                        </label>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <GitBranch size={16} />
                                        {!isCreatingBranch ? (
                                            <div className="flex-1 flex gap-2">
                                                <select
                                                    value={selectedBranch}
                                                    onChange={(e) => setSelectedBranch(e.target.value)}
                                                    className="neu-input text-sm flex-1"
                                                >
                                                    {branches.length > 0 ? (
                                                        branches.map((b: any) => (
                                                            <option key={b.name} value={b.name}>{b.name}</option>
                                                        ))
                                                    ) : (
                                                        <option value="main">main</option>
                                                    )}
                                                </select>
                                                <button
                                                    onClick={() => setIsCreatingBranch(true)}
                                                    className="w-10 h-10 border-2 border-[var(--border)] flex items-center justify-center bg-[var(--accent-yellow)] hover:bg-[var(--text-primary)] hover:text-white transition-all text-black"
                                                    title="Create new branch"
                                                >
                                                    <Plus size={20} />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex-1 flex gap-2">
                                                <NeuInput
                                                    placeholder="new-branch-name"
                                                    value={customBranchName}
                                                    onChange={(e) => setCustomBranchName(e.target.value)}
                                                    className="flex-1 text-sm h-10"
                                                />
                                                <button
                                                    onClick={() => setIsCreatingBranch(false)}
                                                    className="px-3 border-2 border-[var(--border)] font-heading text-[10px] bg-[var(--accent-red)] text-black"
                                                >
                                                    CANCEL
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </NeuCard>

                    {/* WARNING MESSAGE */}
                    <div className="p-3 bg-[var(--accent-pink)] border-2 border-[var(--border)] flex items-center gap-3">
                        <AlertCircle size={20} className="text-black animate-pulse" />
                        <p className="font-heading text-[11px] uppercase text-black leading-tight">
                            Important: Do not switch tabs or close the application while the push operation is in progress.
                        </p>
                    </div>

                    {/* Commit message */}
                    <div ref={commitRef}>
                        <NeuCard padding="md" hover={false} className={cn(showValidation && !commitMessage && "border-[var(--accent-red)]")}>
                            <h3 className="font-heading text-sm uppercase mb-3 flex items-center justify-between">
                                <div className="flex items-center gap-2"><FileText size={16} /> Commit Message</div>
                                {showValidation && !commitMessage && <NeuBadge color="pink" className="text-[8px] text-black font-bold">REQUIRED</NeuBadge>}
                            </h3>
                            <NeuInput
                                placeholder="feat: add awesome new feature"
                                value={commitMessage}
                                onChange={(e) => setCommitMessage(e.target.value)}
                                className={cn("mb-2", showValidation && !commitMessage && "border-[var(--accent-red)] outline-[var(--accent-red)]")}
                            />
                            <NeuTextarea
                                placeholder="Extended description (optional)..."
                                rows={3}
                                className="text-xs"
                            />
                        </NeuCard>
                    </div>

                    {/* Push button */}
                    <NeuButton
                        variant="green"
                        size="lg"
                        className="w-full text-lg animate-pulse-slow"
                        onClick={handlePush}
                        icon={<Upload size={20} />}
                    >
                        PUSH TO GITHUB
                    </NeuButton>
                </div>
            )}

            {/* STEP 2: Pushing animation */}
            {step === 'pushing' && (
                <NeuCard padding="lg" hover={false} className="text-center space-y-6">
                    <div className="flex justify-center">
                        <div className="w-24 h-24 relative flex items-center justify-center">
                            {/* Spinning outer ring */}
                            <div className="absolute inset-0 border-4 border-[var(--border)] border-t-[var(--accent-green)] rounded-full animate-spin" />
                            {/* Static black icon */}
                            <Upload size={40} className="text-black" />
                        </div>
                    </div>

                    <div>
                        <p className="font-heading text-xl">{pushProgress}% COMPLETE</p>
                        <div className="neu-loading w-full h-4 border-2 border-[var(--border)] mt-4" />
                    </div>

                    {/* WARNING MESSAGE during push */}
                    <div className="p-3 bg-[var(--accent-pink)] border-2 border-[var(--border)] flex items-center gap-3 mx-auto max-w-sm">
                        <AlertCircle size={20} className="text-black animate-pulse flex-shrink-0" />
                        <p className="font-heading text-[10px] uppercase text-black leading-tight text-left">
                            Critical: Do not switch tabs or close the app while the push is in progress.
                        </p>
                    </div>

                    {/* Console log */}
                    <div className="bg-[var(--bg-dark)] border-3 border-[var(--border)] p-4 text-left max-h-[240px] overflow-y-auto shadow-sm">
                        {pushLog.map((log, i) => (
                            <p key={i} className="font-mono text-[11px] text-[var(--accent-green)] leading-relaxed">{log}</p>
                        ))}
                    </div>
                </NeuCard>
            )}

            {/* STEP 3: Done */}
            {step === 'done' && (
                <NeuCard padding="lg" hover={false} className="text-center space-y-4">
                    <div className="w-20 h-20 mx-auto bg-[var(--accent-green)] border-3 border-[var(--border)] flex items-center justify-center animate-scale-in">
                        <CheckCircle size={40} />
                    </div>
                    <p className="font-heading text-2xl uppercase">Push Successful!</p>
                    <p className="font-body text-sm text-[var(--text-secondary)]">
                        Your content has been synchronized with GitHub.
                    </p>

                    <div className="bg-[var(--bg-dark)] border-2 border-[var(--border)] p-3 text-left max-h-[160px] overflow-y-auto">
                        {pushLog.map((log, i) => (
                            <p key={i} className="font-mono text-[10px] text-[var(--accent-green)] leading-relaxed">{log}</p>
                        ))}
                    </div>

                    <div className="flex gap-3 justify-center pt-4">
                        <NeuButton variant="yellow" onClick={resetForm}>Push Another</NeuButton>
                        <NeuButton onClick={() => window.location.href = '#/repos'}>View Repos</NeuButton>
                    </div>
                </NeuCard>
            )}

            {/* ERROR state */}
            {step === 'error' && (
                <NeuCard padding="lg" hover={false} className="text-center space-y-4 border-[var(--accent-red)] font-bold">
                    <div className="w-20 h-20 mx-auto bg-[var(--accent-red)] border-3 border-[var(--border)] flex items-center justify-center animate-shake">
                        <AlertCircle size={40} className="text-black" />
                    </div>
                    <p className="font-heading text-2xl uppercase text-black bg-[var(--accent-red)] p-2">Operation Failed</p>

                    <div className="bg-[var(--bg-dark)] border-2 border-[var(--border)] p-3 text-left max-h-[200px] overflow-y-auto">
                        {pushLog.map((log, i) => (
                            <p key={i} className="font-mono text-[11px] text-[var(--accent-red)] leading-relaxed">{log}</p>
                        ))}
                    </div>

                    <div className="flex gap-3 justify-center pt-4">
                        <NeuButton variant="yellow" onClick={() => setStep('select')}>Edit & Retry</NeuButton>
                        <NeuButton onClick={resetForm}>Reset form</NeuButton>
                    </div>
                </NeuCard>
            )}
        </div>
    );
}
