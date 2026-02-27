import { Minus, Square, X } from 'lucide-react';
import octocat from '../../assets/octocat.png';

export function Titlebar() {
    const isElectron = !!window.electronAPI;

    const handleMinimize = () => window.electronAPI?.minimize();
    const handleMaximize = () => window.electronAPI?.maximize();
    const handleClose = () => window.electronAPI?.close();

    return (
        <div className="drag-region h-10 bg-[var(--bg-card)] border-b-3 border-[var(--border)] flex items-center justify-between px-4 select-none overflow-hidden">
            {/* App title */}
            <div className="flex items-center gap-2">
                <img src={octocat} alt="" className="w-5 h-5" />
                <span className="font-heading text-base tracking-wider">
                    my<span className="text-[var(--accent-blue)]">Git</span>
                </span>
                <span className="font-mono text-[10px] text-[var(--text-secondary)] uppercase">v1.0.0</span>
            </div>

            {/* Window controls — constrained height */}
            {isElectron && (
                <div className="no-drag flex items-center h-full">
                    <button
                        onClick={handleMinimize}
                        className="w-10 h-full flex items-center justify-center hover:bg-[var(--accent-yellow)] transition-colors"
                    >
                        <Minus size={14} />
                    </button>
                    <button
                        onClick={handleMaximize}
                        className="w-10 h-full flex items-center justify-center hover:bg-[var(--accent-blue)] hover:text-white transition-colors"
                    >
                        <Square size={12} />
                    </button>
                    <button
                        onClick={handleClose}
                        className="w-10 h-full flex items-center justify-center hover:bg-[var(--accent-red)] hover:text-white transition-colors"
                    >
                        <X size={14} />
                    </button>
                </div>
            )}
        </div>
    );
}
