import React, { useState } from 'react';
import { Github, Shield, Lock } from 'lucide-react';
import { NeuButton } from '../../components/ui/NeuButton';
import { NeuCard } from '../../components/ui/NeuCard';
import { useAuthStore } from '../../store/authStore';
import { fetchUser } from '../../lib/octokit';
import { useNavigate } from 'react-router-dom';
import octocat from '../../assets/octocat.png';

export function LoginPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const { setToken, setUser, setLoading } = useAuthStore();
    const navigate = useNavigate();

    const handleConnect = async () => {
        setIsLoading(true);
        setError(null);

        try {
            if (window.electronAPI) {
                const result = await window.electronAPI.startOAuth();
                if (result.success && result.token) {
                    setToken(result.token);
                    const user = await fetchUser(result.token);
                    setUser(user as any);
                } else {
                    setError(result.error || 'OAuth failed');
                }
            } else {
                // Browser dev mode fallback
                setError('OAuth requires Electron. Run with npm run electron:dev');
            }
        } catch (err: any) {
            setError(err.message || 'Connection failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-full flex items-center justify-center bg-[var(--bg-primary)]">
            <div className="text-center max-w-md mx-auto px-4">
                <p className="font-mono text-[10px] text-[var(--text-secondary)] mb-12 uppercase tracking-[0.2em]">
                    Developed by SNJY
                </p>

                {/* Logo & Branding */}
                <div className="mb-8 flex flex-col items-center">
                    <img src={octocat} alt="Octocat" className="w-32 h-32 mb-6 drop-shadow-neu-lg" />
                    <div className="inline-block border-4 border-black bg-[var(--accent-yellow)] p-4 shadow-neu-lg mb-4"
                        style={{ transform: 'rotate(-2deg)' }}>
                        <h1 className="font-heading text-5xl tracking-tight uppercase">
                            my<span className="text-[var(--accent-blue)]">Git</span>
                        </h1>
                    </div>
                    <p className="font-mono text-[10px] text-[var(--text-secondary)] mt-2 uppercase tracking-wider">
                        GitHub, unchained.
                    </p>
                </div>

                {/* Connect button */}
                <NeuCard hover={false} padding="lg" className="mb-6">
                    <div className="mb-6 flex items-start gap-3 text-left">
                        <input
                            type="checkbox"
                            id="terms"
                            checked={acceptedTerms}
                            onChange={(e) => setAcceptedTerms(e.target.checked)}
                            className="w-5 h-5 border-3 border-[var(--border)] bg-white cursor-pointer mt-0.5 accent-black"
                        />
                        <label htmlFor="terms" className="font-body text-xs text-[var(--text-primary)] cursor-pointer select-none">
                            I accept the <button onClick={() => navigate('/legal')} className="text-[var(--accent-blue)] font-bold hover:underline">Privacy Policy</button> and <button onClick={() => navigate('/legal')} className="text-[var(--accent-blue)] font-bold hover:underline">Terms & Conditions</button>.
                        </label>
                    </div>

                    <NeuButton
                        variant="yellow"
                        size="lg"
                        onClick={handleConnect}
                        disabled={isLoading || !acceptedTerms}
                        className="w-full text-lg"
                        icon={<Github size={22} />}
                    >
                        {isLoading ? (
                            <span className="inline-flex items-center gap-2">
                                <span className="neu-loading w-5 h-5 border-2 border-[var(--border)]" />
                                CONNECTING...
                            </span>
                        ) : (
                            'CONNECT GITHUB'
                        )}
                    </NeuButton>

                    {error && (
                        <div className="mt-4 p-3 border-2 border-[var(--accent-red)] bg-red-50 text-left">
                            <p className="font-mono text-xs text-[var(--accent-red)]">{error}</p>
                        </div>
                    )}
                </NeuCard>

                {/* Security notice */}
                <NeuCard hover={false} padding="sm" className="text-left">
                    <div className="flex items-start gap-2 mb-2">
                        <Shield size={16} className="text-[var(--accent-green)] flex-shrink-0 mt-0.5" />
                        <p className="font-body text-xs text-[var(--text-secondary)]">
                            Your OAuth token is stored encrypted in your OS keychain. It is never logged or shared with third parties.
                        </p>
                    </div>
                    <div className="flex items-start gap-2">
                        <Lock size={16} className="text-[var(--accent-blue)] flex-shrink-0 mt-0.5" />
                        <p className="font-body text-xs text-[var(--text-secondary)]">
                            Data is processed locally. Only GitHub API responses are fetched — we store nothing on external servers beyond your settings via Supabase.
                        </p>
                    </div>
                </NeuCard>

                {/* Legal links */}
                <div className="mt-4 flex items-center justify-center gap-4">
                    <button onClick={() => navigate('/legal')} className="font-mono text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] uppercase underline">
                        Legal Information
                    </button>
                    <span className="text-[var(--text-secondary)]">·</span>
                    <span className="font-mono text-[10px] text-[var(--text-secondary)] uppercase">
                        Built by SNJY
                    </span>
                </div>
            </div>
        </div>
    );
}
