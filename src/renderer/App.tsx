import React, { useEffect } from 'react';
import { HashRouter, useNavigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useUIStore } from './store/uiStore';
import { fetchUser } from './lib/octokit';
import { Titlebar } from './components/layout/Titlebar';
import { Sidebar } from './components/layout/Sidebar';
import { AppRouter } from './router';
import { NeuToastContainer } from './components/ui/NeuToast';
import { useInternetStatus } from './hooks/useInternetStatus';
import { AlertCircle } from 'lucide-react';
import octocatLogo from './assets/octocat.png';

function AppContent() {
    const { isAuthenticated, setToken, setUser, setLoading, isLoading } = useAuthStore();
    const { theme } = useUIStore();
    const navigate = useNavigate();
    const isOnline = useInternetStatus();

    // Check for existing token on mount
    useEffect(() => {
        checkAuth();
    }, []);

    // Apply theme
    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
    }, [theme]);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const ctrl = e.ctrlKey || e.metaKey;

            if (ctrl && e.key === 'k') {
                e.preventDefault();
                navigate('/explore');
            }
            if (ctrl && e.key === ',') {
                e.preventDefault();
                navigate('/settings');
            }
            if (ctrl && e.key === 'r') {
                e.preventDefault();
                window.location.reload();
            }
            if (ctrl && e.key === 'n') {
                e.preventDefault();
                navigate('/repos');
            }
            if (ctrl && e.key === 'p') {
                e.preventDefault();
                navigate('/push');
            }
            if (ctrl && e.key === 'h') {
                e.preventDefault();
                navigate('/home');
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [navigate]);

    const checkAuth = async () => {
        setLoading(true);
        try {
            if (window.electronAPI) {
                const storedToken = await window.electronAPI.getToken();
                if (storedToken) {
                    setToken(storedToken);
                    const user = await fetchUser(storedToken);
                    setUser(user as any);
                }
            }
        } catch (err) {
            console.error('Auth check failed:', err);
        } finally {
            setLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-[var(--bg-primary)] p-6">
                <div className="neu-card p-12 text-center animate-pulse">
                    <img src={octocatLogo} alt="myGit" className="w-24 h-24 mx-auto mb-6" />
                    <h1 className="font-heading text-2xl uppercase tracking-tighter">Initializing myGit</h1>
                    <p className="font-body text-sm text-[var(--text-secondary)] mt-2">Connecting to the grid...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col bg-[var(--bg-primary)]">
            <Titlebar />
            {!isOnline && (
                <div className="bg-[var(--accent-red)] border-b-3 border-[var(--border)] px-4 py-1.5 flex items-center justify-center gap-2 z-[60] animate-in slide-in-from-top duration-300">
                    <AlertCircle size={14} className="text-black" />
                    <p className="font-heading text-[10px] uppercase text-black">Not Connected to Internet</p>
                </div>
            )}
            <div className="flex-1 flex overflow-hidden">
                {isAuthenticated && <Sidebar />}
                <main className="flex-1 overflow-hidden">
                    <AppRouter isAuthenticated={isAuthenticated} />
                </main>
            </div>
            <NeuToastContainer />
        </div>
    );
}

export default function App() {
    return (
        <HashRouter>
            <AppContent />
        </HashRouter>
    );
}
