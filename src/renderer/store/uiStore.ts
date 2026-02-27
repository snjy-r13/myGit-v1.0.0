import { create } from 'zustand';

interface UIState {
    theme: 'light' | 'dark' | 'system';
    sidebarCollapsed: boolean;
    currentPage: string;
    commandPaletteOpen: boolean;

    setTheme: (theme: 'light' | 'dark' | 'system') => void;
    toggleSidebar: () => void;
    setCurrentPage: (page: string) => void;
    toggleCommandPalette: () => void;
}

export const useUIStore = create<UIState>((set) => ({
    theme: 'light',
    sidebarCollapsed: false,
    currentPage: '/home',
    commandPaletteOpen: false,

    setTheme: (theme) => {
        set({ theme });
        const root = document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else if (theme === 'light') {
            root.classList.remove('dark');
        } else {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            root.classList.toggle('dark', prefersDark);
        }
    },
    toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
    setCurrentPage: (currentPage) => set({ currentPage }),
    toggleCommandPalette: () => set((s) => ({ commandPaletteOpen: !s.commandPaletteOpen })),
}));
