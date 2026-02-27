import { IpcMain, shell, dialog, app, BrowserWindow } from 'electron';
import * as fs from 'fs';
import * as path from 'path';

export function registerSystemIpc(ipcMain: IpcMain, getMainWindow: () => BrowserWindow | null) {
    ipcMain.handle('system:writeFile', async (_event, filePath: string, content: string) => {
        try {
            const dir = path.dirname(filePath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            fs.writeFileSync(filePath, content, 'utf8');
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle('system:deletePath', async (_event, targetPath: string) => {
        try {
            if (!fs.existsSync(targetPath)) {
                return { success: false, error: 'File or directory does not exist' };
            }

            const stats = fs.statSync(targetPath);
            if (stats.isDirectory()) {
                fs.rmSync(targetPath, { recursive: true, force: true });
            } else {
                fs.unlinkSync(targetPath);
            }
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle('system:openExternal', async (_event, url: string) => {
        await shell.openExternal(url);
    });

    ipcMain.handle('system:selectDirectory', async () => {
        const mainWindow = getMainWindow();
        if (!mainWindow) return null;

        const result = await dialog.showOpenDialog(mainWindow, {
            properties: ['openDirectory'],
        });

        return result.canceled ? null : result.filePaths[0];
    });

    ipcMain.handle('system:selectFile', async () => {
        const mainWindow = getMainWindow();
        if (!mainWindow) return null;

        const result = await dialog.showOpenDialog(mainWindow, {
            properties: ['openFile'],
        });

        return result.canceled ? null : result.filePaths[0];
    });

    ipcMain.handle('system:getAppVersion', () => {
        return app.getVersion();
    });

    ipcMain.handle('system:getPlatform', () => {
        return process.platform;
    });

    ipcMain.handle('system:getPathSize', async (_event, pathStr: string) => {
        try {
            if (!fs.existsSync(pathStr)) return 0;
            const stats = fs.statSync(pathStr);
            if (stats.isFile()) return stats.size;

            let totalSize = 0;
            const calculateDirSize = (dir: string) => {
                const files = fs.readdirSync(dir);
                for (const file of files) {
                    const filePath = path.join(dir, file);
                    const fileStats = fs.statSync(filePath);
                    if (fileStats.isDirectory()) {
                        calculateDirSize(filePath);
                    } else {
                        totalSize += fileStats.size;
                    }
                }
            };

            calculateDirSize(pathStr);
            return totalSize;
        } catch (err) {
            return 0;
        }
    });
}
