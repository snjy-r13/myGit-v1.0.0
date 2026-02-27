import { contextBridge, ipcRenderer } from 'electron';

// Expose protected APIs to the renderer process
contextBridge.exposeInMainWorld('electronAPI', {
    // Window controls
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:isMaximized'),

    // Auth
    startOAuth: () => ipcRenderer.invoke('auth:startOAuth'),
    getToken: () => ipcRenderer.invoke('auth:getToken'),
    deleteToken: () => ipcRenderer.invoke('auth:deleteToken'),
    isAuthenticated: () => ipcRenderer.invoke('auth:isAuthenticated'),

    // Git operations
    gitClone: (url: string, path: string) => ipcRenderer.invoke('git:clone', url, path),
    gitStatus: (repoPath: string) => ipcRenderer.invoke('git:status', repoPath),
    gitAdd: (repoPath: string, files: string[]) => ipcRenderer.invoke('git:add', repoPath, files),
    gitCommit: (repoPath: string, message: string) => ipcRenderer.invoke('git:commit', repoPath, message),
    gitPush: (repoPath: string, branch?: string) => ipcRenderer.invoke('git:push', repoPath, branch),
    gitPull: (repoPath: string, branch?: string) => ipcRenderer.invoke('git:pull', repoPath, branch),
    gitFetch: (repoPath: string) => ipcRenderer.invoke('git:fetch', repoPath),
    gitLog: (repoPath: string, maxCount?: number) => ipcRenderer.invoke('git:log', repoPath, maxCount),
    gitBranches: (repoPath: string) => ipcRenderer.invoke('git:branches', repoPath),
    gitCheckout: (repoPath: string, branch: string) => ipcRenderer.invoke('git:checkout', repoPath, branch),
    gitCreateBranch: (repoPath: string, branch: string) => ipcRenderer.invoke('git:createBranch', repoPath, branch),
    gitDeleteBranch: (repoPath: string, branch: string) => ipcRenderer.invoke('git:deleteBranch', repoPath, branch),
    gitStash: (repoPath: string) => ipcRenderer.invoke('git:stash', repoPath),
    gitStashPop: (repoPath: string) => ipcRenderer.invoke('git:stashPop', repoPath),
    gitInit: (repoPath: string) => ipcRenderer.invoke('git:init', repoPath),
    gitAddRemote: (repoPath: string, name: string, url: string) => ipcRenderer.invoke('git:addRemote', repoPath, name, url),

    // Storage
    storeGet: (key: string) => ipcRenderer.invoke('store:get', key),
    storeSet: (key: string, value: any) => ipcRenderer.invoke('store:set', key, value),
    storeDelete: (key: string) => ipcRenderer.invoke('store:delete', key),

    // System
    openExternal: (url: string) => ipcRenderer.invoke('system:openExternal', url),
    selectDirectory: () => ipcRenderer.invoke('system:selectDirectory'),
    selectFile: () => ipcRenderer.invoke('system:selectFile'),
    writeFile: (filePath: string, content: string) => ipcRenderer.invoke('system:writeFile', filePath, content),
    deletePath: (targetPath: string) => ipcRenderer.invoke('system:deletePath', targetPath),
    getAppVersion: () => ipcRenderer.invoke('system:getAppVersion'),
    getPlatform: () => ipcRenderer.invoke('system:getPlatform'),
    getPathSize: (pathStr: string) => ipcRenderer.invoke('system:getPathSize', pathStr),

    // Event listeners
    onOAuthCallback: (callback: (token: string) => void) =>
        ipcRenderer.on('auth:oauthCallback', (_event, token) => callback(token)),
    onGitProgress: (callback: (data: any) => void) =>
        ipcRenderer.on('git:progress', (_event, data) => callback(data)),
});

// Type declarations for the renderer
export type ElectronAPI = typeof window.electronAPI;
