import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Profile helpers
export async function upsertProfile(profile: {
    github_id: number;
    username: string;
    display_name?: string;
    avatar_url?: string;
    bio?: string;
    email?: string;
    plan?: string;
    location?: string;
    company?: string;
    website?: string;
    twitter?: string;
}) {
    const { data, error } = await supabase
        .from('profiles')
        .upsert(profile, { onConflict: 'github_id' })
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function getProfile(githubId: number) {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('github_id', githubId)
        .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
}

// Settings helpers
export async function upsertSettings(profileId: string, settings: Record<string, any>) {
    const { data, error } = await supabase
        .from('app_settings')
        .upsert({ profile_id: profileId, ...settings }, { onConflict: 'profile_id' })
        .select()
        .single();

    if (error) throw error;
    return data;
}

// Error logging
export async function logError(profileId: string, errorType: string, message: string, context?: any, resolution?: string, autoRollback = false) {
    const { error } = await supabase
        .from('error_logs')
        .insert({ profile_id: profileId, error_type: errorType, message, context, resolution, auto_rollback: autoRollback });

    if (error) console.error('Failed to log error to Supabase:', error);
}
