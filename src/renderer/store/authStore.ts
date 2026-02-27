import { create } from 'zustand';

interface User {
    login: string;
    id: number;
    avatar_url: string;
    name: string | null;
    bio: string | null;
    email: string | null;
    plan?: { name: string };
    public_repos: number;
    followers: number;
    following: number;
    location: string | null;
    company: string | null;
    blog: string | null;
    twitter_username: string | null;
}

interface AuthState {
    token: string | null;
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;

    setToken: (token: string) => void;
    setUser: (user: User) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    token: null,
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,

    setToken: (token) => set({ token, isAuthenticated: true, error: null }),
    setUser: (user) => set({ user }),
    setLoading: (isLoading) => set({ isLoading }),
    setError: (error) => set({ error, isLoading: false }),
    logout: () => set({ token: null, user: null, isAuthenticated: false }),
}));
