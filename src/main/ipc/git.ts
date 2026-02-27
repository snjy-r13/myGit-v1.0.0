import { IpcMain, BrowserWindow } from 'electron';
import { GitService } from '../services/git-service';

const gitService = new GitService();

export function registerGitIpc(ipcMain: IpcMain) {
    ipcMain.handle('git:clone', async (_event, url: string, targetPath: string) => {
        try {
            await gitService.clone(url, targetPath);
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('git:status', async (_event, repoPath: string) => {
        try {
            const status = await gitService.status(repoPath);
            return { success: true, data: status };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('git:add', async (_event, repoPath: string, files: string[]) => {
        try {
            await gitService.add(repoPath, files);
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('git:commit', async (_event, repoPath: string, message: string) => {
        try {
            const result = await gitService.commit(repoPath, message);
            return { success: true, data: result };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('git:push', async (_event, repoPath: string, branch?: string) => {
        try {
            await gitService.push(repoPath, branch);
            return { success: true };
        } catch (error: any) {
            // Auto-rollback: try pull on push failure
            try {
                await gitService.pull(repoPath, branch);
                return { success: false, error: error.message, rollback: 'pull_success' };
            } catch (rollbackError: any) {
                return { success: false, error: error.message, rollback: 'pull_failed', rollbackError: rollbackError.message };
            }
        }
    });

    ipcMain.handle('git:pull', async (_event, repoPath: string, branch?: string) => {
        try {
            const result = await gitService.pull(repoPath, branch);
            return { success: true, data: result };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('git:fetch', async (_event, repoPath: string) => {
        try {
            await gitService.fetch(repoPath);
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('git:log', async (_event, repoPath: string, maxCount?: number) => {
        try {
            const log = await gitService.log(repoPath, maxCount);
            return { success: true, data: log };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('git:branches', async (_event, repoPath: string) => {
        try {
            const branches = await gitService.branches(repoPath);
            return { success: true, data: branches };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('git:checkout', async (_event, repoPath: string, branch: string) => {
        try {
            await gitService.checkout(repoPath, branch);
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('git:createBranch', async (_event, repoPath: string, branch: string) => {
        try {
            await gitService.createBranch(repoPath, branch);
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('git:deleteBranch', async (_event, repoPath: string, branch: string) => {
        try {
            await gitService.deleteBranch(repoPath, branch);
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('git:stash', async (_event, repoPath: string) => {
        try {
            await gitService.stash(repoPath);
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('git:stashPop', async (_event, repoPath: string) => {
        try {
            await gitService.stashPop(repoPath);
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('git:init', async (_event, repoPath: string) => {
        try {
            await gitService.init(repoPath);
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('git:addRemote', async (_event, repoPath: string, name: string, url: string) => {
        try {
            await gitService.addRemote(repoPath, name, url);
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });
}
