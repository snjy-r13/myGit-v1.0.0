/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_SUPABASE_URL: string;
    readonly VITE_SUPABASE_ANON_KEY: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}

interface Window {
    electronAPI: {
        minimize: () => Promise<void>;
        maximize: () => Promise<void>;
        close: () => Promise<void>;
        isMaximized: () => Promise<boolean>;
        startOAuth: () => Promise<{ success: boolean; token?: string; error?: string }>;
        getToken: () => Promise<string | null>;
        deleteToken: () => Promise<{ success: boolean }>;
        isAuthenticated: () => Promise<boolean>;
        gitClone: (url: string, path: string) => Promise<{ success: boolean; error?: string }>;
        gitStatus: (repoPath: string) => Promise<any>;
        gitAdd: (repoPath: string, files: string[]) => Promise<any>;
        gitCommit: (repoPath: string, message: string) => Promise<any>;
        gitPush: (repoPath: string, branch?: string) => Promise<any>;
        gitPull: (repoPath: string, branch?: string) => Promise<any>;
        gitFetch: (repoPath: string) => Promise<any>;
        gitLog: (repoPath: string, maxCount?: number) => Promise<any>;
        gitBranches: (repoPath: string) => Promise<any>;
        gitCheckout: (repoPath: string, branch: string) => Promise<any>;
        gitCreateBranch: (repoPath: string, branch: string) => Promise<any>;
        gitDeleteBranch: (repoPath: string, branch: string) => Promise<any>;
        gitStash: (repoPath: string) => Promise<any>;
        gitStashPop: (repoPath: string) => Promise<any>;
        gitInit: (repoPath: string) => Promise<any>;
        gitAddRemote: (repoPath: string, name: string, url: string) => Promise<any>;
        storeGet: (key: string) => Promise<any>;
        storeSet: (key: string, value: any) => Promise<any>;
        storeDelete: (key: string) => Promise<any>;
        openExternal: (url: string) => Promise<void>;
        selectDirectory: () => Promise<string | null>;
        selectFile: () => Promise<string | null>;
        writeFile: (filePath: string, content: string) => Promise<{ success: boolean; error?: string }>;
        deletePath: (targetPath: string) => Promise<{ success: boolean; error?: string }>;
        getAppVersion: () => Promise<string>;
        getPlatform: () => Promise<string>;
        getPathSize: (pathStr: string) => Promise<number>;
        onOAuthCallback: (callback: (token: string) => void) => void;
        onGitProgress: (callback: (data: any) => void) => void;
    };
}
