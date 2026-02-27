import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { NeuCard } from '../../components/ui/NeuCard';
import { NeuButton } from '../../components/ui/NeuButton';
import { NeuSwitch } from '../../components/ui/NeuSwitch';
import { NeuInput } from '../../components/ui/NeuInput';
import { showToast } from '../../components/ui/NeuToast';
import { User, Palette, GitBranch, Keyboard, Info, Trash2, Save, Instagram, Linkedin } from 'lucide-react';
import { cn } from '../../lib/utils';
import { NeuConfirmModal } from '../../components/ui/NeuConfirmModal';

export function AppSettingsPage() {
    const { user, logout } = useAuthStore();
    const { theme, setTheme } = useUIStore();

    const [gitName, setGitName] = useState('');
    const [gitEmail, setGitEmail] = useState('');
    const [defaultClonePath, setDefaultClonePath] = useState('');
    const [hasChanges, setHasChanges] = useState(false);
    const [isResetModalOpen, setIsResetModalOpen] = useState(false);

    // Load saved settings on mount
    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        if (!window.electronAPI) return;
        const name = await window.electronAPI.storeGet('settings.gitName');
        const email = await window.electronAPI.storeGet('settings.gitEmail');
        const clonePath = await window.electronAPI.storeGet('settings.defaultClonePath');
        if (name) setGitName(name);
        if (email) setGitEmail(email);
        if (clonePath) setDefaultClonePath(clonePath);
    };

    const handleSave = async () => {
        if (!window.electronAPI) return;
        try {
            await window.electronAPI.storeSet('settings.gitName', gitName);
            await window.electronAPI.storeSet('settings.gitEmail', gitEmail);
            await window.electronAPI.storeSet('settings.defaultClonePath', defaultClonePath);
            await window.electronAPI.storeSet('settings.theme', theme);
            setHasChanges(false);
            showToast({ type: 'success', title: 'Settings Saved', message: 'Your preferences have been saved' });
        } catch (err: any) {
            showToast({ type: 'error', title: 'Save Failed', message: err.message });
        }
    };

    const handleBrowseClonePath = async () => {
        if (!window.electronAPI) {
            showToast({ type: 'error', title: 'Desktop Only', message: 'This feature requires the desktop app' });
            return;
        }
        const dir = await window.electronAPI.selectDirectory();
        if (dir) {
            setDefaultClonePath(dir);
            setHasChanges(true);
        }
    };


    const handleDeleteAllData = () => {
        setIsResetModalOpen(true);
    };

    const confirmDeleteAllData = () => {
        if (window.electronAPI) {
            window.electronAPI.storeSet('__reset', true);
        }
        logout();
        showToast({ type: 'warning', title: 'Data Deleted', message: 'All local data has been removed' });
    };


    return (
        <div className="h-full overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="font-heading text-2xl uppercase">Settings</h1>
                {hasChanges && (
                    <NeuButton variant="green" size="sm" onClick={handleSave} icon={<Save size={14} />}>
                        Save Changes
                    </NeuButton>
                )}
            </div>

            {/* Account */}
            <section>
                <h2 className="font-heading text-sm uppercase mb-3 flex items-center gap-2"><User size={16} />Account</h2>
                <NeuCard padding="md" hover={false}>
                    <div className="flex items-center gap-4">
                        {user?.avatar_url && <img src={user.avatar_url} className="w-12 h-12 border-2 border-[var(--border)]" />}
                        <div>
                            <p className="font-heading text-sm">{user?.login}</p>
                            <p className="font-mono text-xs text-[var(--text-secondary)]">{user?.email || 'No email'}</p>
                        </div>
                        <NeuButton size="sm" variant="danger" className="ml-auto" onClick={logout}>Sign Out</NeuButton>
                    </div>
                </NeuCard>
            </section>

            {/* Appearance */}
            <section>
                <h2 className="font-heading text-sm uppercase mb-3 flex items-center gap-2"><Palette size={16} />Appearance</h2>
                <NeuCard padding="md" hover={false} className="space-y-4">
                    <div>
                        <p className="font-body text-xs uppercase mb-2">Theme</p>
                        <div className="flex gap-2">
                            {(['light', 'dark', 'system'] as const).map((t) => (
                                <button
                                    key={t}
                                    onClick={() => { setTheme(t); setHasChanges(true); }}
                                    className={cn(
                                        'px-4 py-2 border-2 border-[var(--border)] font-mono text-xs uppercase transition-all',
                                        theme === t ? 'bg-[var(--text-primary)] text-[var(--bg-card)]' : 'hover:bg-[var(--accent-yellow)]'
                                    )}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>
                </NeuCard>
            </section>

            {/* Git Config */}
            <section>
                <h2 className="font-heading text-sm uppercase mb-3 flex items-center gap-2"><GitBranch size={16} />Git Config</h2>
                <NeuCard padding="md" hover={false} className="space-y-3">
                    <NeuInput
                        label="User Name (optional)"
                        placeholder="Your Name"
                        value={gitName}
                        onChange={(e) => { setGitName(e.target.value); setHasChanges(true); }}
                    />
                    <NeuInput
                        label="User Email (optional)"
                        placeholder="you@example.com"
                        value={gitEmail}
                        onChange={(e) => { setGitEmail(e.target.value); setHasChanges(true); }}
                    />
                    <div>
                        <p className="font-body text-xs uppercase mb-1">Default Clone Path (recommended)</p>
                        <div className="flex gap-2">
                            <NeuInput
                                placeholder="C:\dev\repos"
                                value={defaultClonePath}
                                onChange={(e) => { setDefaultClonePath(e.target.value); setHasChanges(true); }}
                                className="flex-1"
                            />
                            <NeuButton size="sm" onClick={handleBrowseClonePath} className="text-black">Browse</NeuButton>
                        </div>
                    </div>
                </NeuCard>
            </section>

            {/* Save button */}
            <NeuButton variant="green" size="lg" className="w-full" onClick={handleSave} icon={<Save size={18} />}>
                SAVE ALL SETTINGS
            </NeuButton>

            {/* Keyboard Shortcuts */}
            <section>
                <h2 className="font-heading text-sm uppercase mb-3 flex items-center gap-2"><Keyboard size={16} />Keyboard Shortcuts</h2>
                <NeuCard padding="md" hover={false}>
                    <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                        {[
                            ['Ctrl + K', 'Search / Command Palette'],
                            ['Ctrl + N', 'New Repo'],
                            ['Ctrl + P', 'Push Page'],
                            ['Ctrl + ,', 'Settings'],
                            ['Ctrl + R', 'Refresh'],
                            ['Ctrl + H', 'Home'],
                            ['Escape', 'Close Modal'],
                        ].map(([key, action]) => (
                            <div key={key} className="flex items-center justify-between py-1 border-b border-[var(--border)]/20">
                                <span className="text-[var(--text-secondary)]">{action}</span>
                                <span className="px-2 py-0.5 bg-[var(--accent-yellow)] border border-[var(--border)] text-[10px]">{key}</span>
                            </div>
                        ))}
                    </div>
                </NeuCard>
            </section>

            {/* Danger Zone */}
            <section>
                <h2 className="font-heading text-sm uppercase mb-3 text-[var(--accent-red)] flex items-center gap-2"><Trash2 size={16} />Danger Zone</h2>
                <NeuCard padding="md" hover={false} className="border-[var(--accent-red)]">
                    <p className="font-body text-xs text-[var(--text-secondary)] mb-3">Delete all local data including tokens, cache, and preferences. This cannot be undone.</p>
                    <NeuButton variant="danger" onClick={handleDeleteAllData}>Delete All Local Data</NeuButton>
                </NeuCard>
            </section>

            {/* About */}
            <section>
                <h2 className="font-heading text-sm uppercase mb-3 flex items-center gap-2"><Info size={16} />About</h2>
                <NeuCard padding="md" hover={false}>
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="font-heading text-lg">my<span className="text-[var(--accent-blue)]">Git</span> <span className="font-mono text-xs text-[var(--text-secondary)]">v1.0.0</span></p>
                            <p className="font-body text-xs text-[var(--text-secondary)] mt-1">GitHub, unchained. Built by <span className="font-bold text-[var(--text-primary)] underline">snjy</span>.</p>
                        </div>
                        <div className="text-right">
                            <p className="font-heading text-[10px] uppercase mb-2">Support?</p>
                            <div className="flex gap-3 justify-end">
                                <button
                                    onClick={() => window.electronAPI.openExternal('https://instagram.com/snjy.13')}
                                    className="p-2 border-2 border-[var(--border)] hover:bg-[var(--accent-pink)] transition-all"
                                    title="Instagram"
                                >
                                    <Instagram size={16} />
                                </button>
                                <button
                                    onClick={() => window.electronAPI.openExternal('https://www.linkedin.com/in/sanjayrajamani/')}
                                    className="p-2 border-2 border-[var(--border)] hover:bg-[var(--accent-blue)] transition-all"
                                    title="LinkedIn"
                                >
                                    <Linkedin size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                </NeuCard>
            </section>

            <NeuConfirmModal
                isOpen={isResetModalOpen}
                onClose={() => setIsResetModalOpen(false)}
                onConfirm={confirmDeleteAllData}
                title="Reset All Data"
                message="Are you sure? This will delete all local data including tokens, cache, and your personal preferences. You will be logged out immediately."
                variant="danger"
                confirmText="Reset Everything"
            />
        </div>
    );
}
