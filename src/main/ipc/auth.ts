import { IpcMain, shell, safeStorage } from 'electron';
import { startOAuthServer, exchangeCodeForToken } from '../auth/oauth-server';
import { TokenStore } from '../auth/token-store';
import { fetchRemoteConfig } from '../lib/remote-config';

const tokenStore = new TokenStore();

export function registerAuthIpc(ipcMain: IpcMain) {
    ipcMain.handle('auth:startOAuth', async () => {
        try {
            const config = await fetchRemoteConfig();
            const clientId = config.GITHUB_CLIENT_ID;

            if (!clientId) {
                throw new Error('GITHUB_CLIENT_ID not found in remote config or .env');
            }

            const port = parseInt(process.env.OAUTH_CALLBACK_PORT || '7823');
            const scopes = 'repo,read:org,workflow,gist,notifications,read:user,user:email,delete_repo,admin:repo_hook,project';

            // Start local callback server
            const code = await startOAuthServer(port, clientId);

            // Exchange code for token
            const token = await exchangeCodeForToken(code, clientId, config.GITHUB_CLIENT_SECRET);

            // Store token encrypted
            tokenStore.setToken(token);

            return { success: true, token };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('auth:getToken', async () => {
        return tokenStore.getToken();
    });

    ipcMain.handle('auth:deleteToken', async () => {
        tokenStore.deleteToken();
        return { success: true };
    });

    ipcMain.handle('auth:isAuthenticated', async () => {
        const token = tokenStore.getToken();
        return !!token;
    });
}
