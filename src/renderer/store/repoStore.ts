import { create } from 'zustand';

interface Repo {
    id: number;
    name: string;
    full_name: string;
    description: string | null;
    private: boolean;
    fork: boolean;
    archived: boolean;
    is_template: boolean;
    language: string | null;
    stargazers_count: number;
    forks_count: number;
    updated_at: string;
    html_url: string;
    clone_url: string;
    ssh_url: string;
    owner: { login: string; avatar_url: string };
    default_branch: string;
    visibility: string;
    topics: string[];
}

interface RepoState {
    repos: Repo[];
    selectedRepo: Repo | null;
    isLoading: boolean;
    error: string | null;
    filter: 'all' | 'public' | 'private' | 'forks' | 'archived' | 'template';
    sort: 'updated' | 'stars' | 'name' | 'size';
    search: string;

    setRepos: (repos: Repo[]) => void;
    setSelectedRepo: (repo: Repo | null) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    setFilter: (filter: RepoState['filter']) => void;
    setSort: (sort: RepoState['sort']) => void;
    setSearch: (search: string) => void;
}

export const useRepoStore = create<RepoState>((set) => ({
    repos: [],
    selectedRepo: null,
    isLoading: false,
    error: null,
    filter: 'all',
    sort: 'updated',
    search: '',

    setRepos: (repos) => set({ repos, isLoading: false }),
    setSelectedRepo: (selectedRepo) => set({ selectedRepo }),
    setLoading: (isLoading) => set({ isLoading }),
    setError: (error) => set({ error, isLoading: false }),
    setFilter: (filter) => set({ filter }),
    setSort: (sort) => set({ sort }),
    setSearch: (search) => set({ search }),
}));
