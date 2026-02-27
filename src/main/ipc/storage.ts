import { IpcMain } from 'electron';
import Store from 'electron-store';

const store = new Store({ name: 'mygit-data' });

export function registerStorageIpc(ipcMain: IpcMain) {
    ipcMain.handle('store:get', async (_event, key: string) => {
        return store.get(key);
    });

    ipcMain.handle('store:set', async (_event, key: string, value: any) => {
        store.set(key, value);
        return { success: true };
    });

    ipcMain.handle('store:delete', async (_event, key: string) => {
        store.delete(key as any);
        return { success: true };
    });
}
