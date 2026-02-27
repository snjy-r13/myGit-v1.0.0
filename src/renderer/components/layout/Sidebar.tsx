import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Home, FolderGit2, Search, CircleDot, GitPullRequest,
    Bell, FileCode, Building2, LayoutGrid, Zap, Settings,
    Download, Moon, Sun, LogOut, Upload
} from 'lucide-react';
import octocat from '../../assets/octocat.png';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { useNotificationStore } from '../../store/notificationStore';
import { NeuBadge } from '../ui/NeuBadge';
import { NeuSwitch } from '../ui/NeuSwitch';
import { NeuConfirmModal } from '../ui/NeuConfirmModal';
import { showToast } from '../ui/NeuToast';
import { cn } from '../../lib/utils';

const navItems = [
    { id: '/home', label: 'HOME', icon: Home },
    { id: '/repos', label: 'REPOS', icon: FolderGit2 },
    { id: '/push', label: 'PUSH', icon: Upload },
    { id: '/explore', label: 'EXPLORE', icon: Search },
    { id: '/issues', label: 'ISSUES', icon: CircleDot, comingSoon: true },
    { id: '/pulls', label: 'PULL REQUESTS', icon: GitPullRequest, comingSoon: true },
    { id: '/notifications', label: 'NOTIFICATIONS', icon: Bell },
    { id: '/gists', label: 'GISTS', icon: FileCode, comingSoon: true },
    { id: '/orgs', label: 'ORGANIZATIONS', icon: Building2, comingSoon: true },
    { id: '/projects', label: 'PROJECTS', icon: LayoutGrid, comingSoon: true },
    { id: '/actions', label: 'ACTIONS', icon: Zap, comingSoon: true },
    { id: '/settings', label: 'SETTINGS', icon: Settings },
];

export function Sidebar() {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuthStore();
    const { theme, setTheme } = useUIStore();
    const { unreadCount } = useNotificationStore();
    const [cloneUrl, setCloneUrl] = useState('');
    const [isCloneModalOpen, setIsCloneModalOpen] = useState(false);
    const [tempDefaultPath, setTempDefaultPath] = useState('');

    const handleNavClick = (path: string) => {
        navigate(path);
    };

    const handleQuickClone = async () => {
        if (!cloneUrl.trim()) return;
        if (!window.electronAPI) {
            showToast({ type: 'error', title: 'Electron Required', message: 'Quick clone requires the desktop app' });
            return;
        }

        try {
            const defaultPath = await window.electronAPI.storeGet('settings.defaultClonePath');

            if (defaultPath) {
                setTempDefaultPath(defaultPath);
                setIsCloneModalOpen(true);
            } else {
                startClone(await window.electronAPI.selectDirectory() || '');
            }
        } catch (err: any) {
            showToast({ type: 'error', title: 'Clone failed', message: err.message });
        }
    };

    const confirmQuickClone = async () => {
        startClone(tempDefaultPath);
    };

    const cancelQuickClone = async () => {
        const dir = await window.electronAPI?.selectDirectory() || '';
        if (dir) startClone(dir);
    };

    const startClone = async (clonePath: string) => {
        if (!clonePath) return;

        try {
            const repoName = cloneUrl.split('/').pop()?.replace('.git', '') || 'repo';
            const fullPath = `${clonePath}\\${repoName}`;

            showToast({ type: 'info', title: 'Cloning...', message: `Cloning to ${fullPath}` });
            const result = await window.electronAPI?.gitClone(cloneUrl, fullPath);

            if (result?.success) {
                showToast({ type: 'success', title: 'Cloned Successfully!', message: `Repository cloned to ${fullPath}` });
                setCloneUrl('');
            } else {
                showToast({ type: 'error', title: 'Clone failed', message: result?.error || 'Unknown error' });
            }
        } catch (err: any) {
            showToast({ type: 'error', title: 'Clone failed', message: err.message });
        }
    };

    const planBadge = user?.plan?.name || 'Free';

    return (
        <aside className="w-64 border-r-3 border-[var(--border)] bg-[var(--bg-card)] flex flex-col h-full">
            {/* Logo area */}
            <div className="p-4 border-b-3 border-[var(--border)] flex items-center justify-center bg-[var(--accent-yellow)]">
                <div className="flex items-center gap-2" style={{ transform: 'rotate(-1deg)' }}>
                    <span className="font-heading text-xl tracking-tight uppercase">
                        my<span className="text-[var(--accent-blue)]">Git</span>
                    </span>
                </div>
            </div>

            {/* User profile section */}
            <div className="p-4 border-b-3 border-[var(--border)]">
                <div className="flex items-center gap-3">
                    {user?.avatar_url ? (
                        <img
                            src={user.avatar_url}
                            alt={user.login}
                            className="w-10 h-10 border-2 border-[var(--border)]"
                        />
                    ) : (
                        <div className="w-10 h-10 bg-[var(--accent-yellow)] border-2 border-[var(--border)] flex items-center justify-center font-heading text-sm">
                            ?
                        </div>
                    )}
                    <div className="flex-1 min-w-0">
                        <p className="font-heading text-sm truncate">{user?.login || 'Not logged in'}</p>
                        <NeuBadge color="yellow" className="text-[9px] mt-0.5">{planBadge}</NeuBadge>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-2">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.id || location.pathname.startsWith(item.id + '/');
                    const Icon = item.icon;

                    return (
                        <button
                            key={item.id}
                            onClick={() => handleNavClick(item.id)}
                            className={cn('sidebar-item w-full text-left', isActive && 'active')}
                        >
                            <Icon size={18} strokeWidth={2.5} className="flex-shrink-0" />
                            <span className="font-body text-sm flex-1">{item.label}</span>
                            {item.comingSoon && (
                                <span className="text-[9px] font-mono text-[var(--text-secondary)]">soon</span>
                            )}
                            {item.id === '/notifications' && unreadCount > 0 && (
                                <NeuBadge color="pink" className="text-[9px] min-w-[20px] text-center">
                                    {unreadCount}
                                </NeuBadge>
                            )}
                        </button>
                    );
                })}
            </nav>

            {/* Quick Clone */}
            <div className="p-3 border-t-3 border-[var(--border)]">
                <div className="relative group">
                    <input
                        placeholder="Quick clone URL..."
                        className="neu-input text-xs pr-14 w-full bg-white shadow-none"
                        value={cloneUrl}
                        onChange={(e) => setCloneUrl(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') handleQuickClone();
                        }}
                    />
                    <button
                        onClick={handleQuickClone}
                        className="absolute right-1.5 top-1.5 bottom-1.5 w-10 bg-[#FF3B30] border-2 border-black shadow-[2px_2px_0px_black] flex items-center justify-center transition-all hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_black] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none group"
                    >
                        <Download size={16} className="text-white fill-white transition-transform group-hover:scale-110" />
                    </button>
                </div>
            </div>

            {/* Bottom controls */}
            <div className="p-3 border-t-3 border-[var(--border)] flex items-center justify-between">
                <NeuSwitch
                    checked={theme === 'dark'}
                    onChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                />
                <div className="flex items-center gap-1">
                    <Sun size={14} className={theme !== 'dark' ? 'text-[var(--accent-yellow)]' : 'opacity-40'} />
                    <span className="text-[10px] font-mono">/</span>
                    <Moon size={14} className={theme === 'dark' ? 'text-[var(--accent-blue)]' : 'opacity-40'} />
                </div>
                <button
                    onClick={logout}
                    className="p-1.5 hover:bg-[var(--accent-red)] hover:text-white border-2 border-[var(--border)] transition-colors"
                    title="Sign out"
                >
                    <LogOut size={14} />
                </button>
            </div>

            {/* Credits */}
            <div className="px-3 pb-3 pt-1">
                <p className="font-mono text-[8px] text-[var(--text-secondary)] uppercase text-center tracking-[0.1em]">
                    Developed by SNJY
                </p>
            </div>

            <NeuConfirmModal
                isOpen={isCloneModalOpen}
                onClose={() => setIsCloneModalOpen(false)}
                onConfirm={confirmQuickClone}
                title="Quick Clone Location"
                message={`Use your default clone directory?\n\n${tempDefaultPath}`}
                confirmText="Use Default"
                cancelText="Choose Other"
            />
        </aside>
    );
}
