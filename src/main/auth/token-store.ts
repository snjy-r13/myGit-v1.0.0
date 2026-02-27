import { app, safeStorage } from 'electron';
import Store from 'electron-store';

const storeName = app.isPackaged ? 'mygit-auth-prod' : 'mygit-auth';
const store = new Store({ name: storeName });
const TOKEN_KEY = 'auth.encryptedToken';

export class TokenStore {
    setToken(token: string): void {
        if (safeStorage.isEncryptionAvailable()) {
            const encrypted = safeStorage.encryptString(token);
            store.set(TOKEN_KEY, encrypted.toString('base64'));
        } else {
            // Fallback: store as-is (less secure, but works on all platforms)
            store.set(TOKEN_KEY, token);
        }
    }

    getToken(): string | null {
        const stored = store.get(TOKEN_KEY) as string | undefined;
        if (!stored) return null;

        if (safeStorage.isEncryptionAvailable()) {
            try {
                const buffer = Buffer.from(stored, 'base64');
                return safeStorage.decryptString(buffer);
            } catch {
                // If decryption fails, it might be stored as plain text
                return stored;
            }
        }

        return stored;
    }

    deleteToken(): void {
        store.delete(TOKEN_KEY as any);
    }
}
