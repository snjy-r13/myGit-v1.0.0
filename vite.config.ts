import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import electron from 'vite-plugin-electron';
import renderer from 'vite-plugin-electron-renderer';
import path from 'path';
import dotenv from 'dotenv';
import fs from 'fs';

// Try loading .env file specifically for build
if (fs.existsSync('.env')) {
    dotenv.config({ path: '.env' });
} else {
    // If no .env, trust system env or CI
    dotenv.config();
}

export default defineConfig({
    plugins: [
        react(),
        electron([
            {
                entry: 'src/main/index.ts',
                vite: {
                    build: {
                        outDir: 'dist-electron/main',
                        rollupOptions: {
                            external: ['electron', 'electron-store', 'simple-git', 'express', 'electron-updater', 'dotenv'],
                        },
                    },
                    define: {
                        'process.env.SUPABASE_URL': JSON.stringify(process.env.SUPABASE_URL),
                        'process.env.SUPABASE_ANON_KEY': JSON.stringify(process.env.SUPABASE_ANON_KEY),
                        'process.env.OAUTH_CALLBACK_PORT': JSON.stringify(process.env.OAUTH_CALLBACK_PORT),
                        'process.env.GITHUB_CLIENT_ID': JSON.stringify(process.env.GITHUB_CLIENT_ID),
                        'process.env.GITHUB_CLIENT_SECRET': JSON.stringify(process.env.GITHUB_CLIENT_SECRET),
                    },
                },
            },
            {
                entry: 'src/preload/index.ts',
                vite: {
                    build: {
                        outDir: 'dist-electron/preload',
                    },
                },
            },
        ]),
        renderer(),
    ],
    define: {
        'process.env.SUPABASE_URL': JSON.stringify(process.env.SUPABASE_URL),
        'process.env.SUPABASE_ANON_KEY': JSON.stringify(process.env.SUPABASE_ANON_KEY),
    },
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'src/renderer'),
        },
    },
    build: {
        outDir: 'dist',
        emptyOutDir: true,
    },
});
