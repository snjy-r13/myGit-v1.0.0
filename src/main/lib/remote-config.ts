import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';

let supabase: any = null;

function getSupabase() {
    if (supabase) return supabase;
    if (!supabaseUrl || !supabaseAnonKey) {
        console.warn('Supabase URL or Anon Key missing from remote config.');
        return null;
    }
    supabase = createClient(supabaseUrl, supabaseAnonKey);
    return supabase;
}

export interface AppConfig {
    GITHUB_CLIENT_ID: string;
    GITHUB_CLIENT_SECRET: string;
    [key: string]: string;
}

let cachedConfig: AppConfig | null = null;

export async function fetchRemoteConfig(): Promise<AppConfig> {
    if (cachedConfig) return cachedConfig;

    try {
        const client = getSupabase();
        if (!client) throw new Error('Supabase client not initialized');

        const { data, error } = await client
            .from('app_config')
            .select('config_key, config_value');

        if (error) throw error;

        const config: AppConfig = {
            GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID || '',
            GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET || '',
        };

        if (data) {
            data.forEach((item: any) => {
                config[item.config_key] = item.config_value;
            });
        }

        cachedConfig = config;
        return config;
    } catch (err) {
        console.error('Failed to fetch remote config from Supabase:', err);
        // Fallback to process.env if DB fails
        return {
            GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID || '',
            GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET || '',
        };
    }
}
