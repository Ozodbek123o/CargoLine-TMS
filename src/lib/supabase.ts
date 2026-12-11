import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

export type BackendConfiguration =
  | { mode: 'demo' }
  | { mode: 'invalid'; error: string }
  | { mode: 'supabase'; client: SupabaseClient };

function createBackendConfiguration(): BackendConfiguration {
  if (!supabaseUrl && !supabaseAnonKey) return { mode: 'demo' };
  if (!supabaseUrl || !supabaseAnonKey) {
    return {
      mode: 'invalid',
      error: 'Set both VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable Supabase.',
    };
  }

  try {
    const url = new URL(supabaseUrl);
    const isLocalhost =
      url.hostname === 'localhost' ||
      url.hostname === '127.0.0.1' ||
      url.hostname === '[::1]';
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && isLocalhost)) {
      throw new Error('Supabase URL must use HTTPS. HTTP is allowed only for local development.');
    }
    if (!supabaseAnonKey || supabaseAnonKey === 'YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY') {
      throw new Error('Set a valid VITE_SUPABASE_ANON_KEY in your environment.');
    }
    return { mode: 'supabase', client: createClient(supabaseUrl, supabaseAnonKey) };
  } catch (error) {
    return {
      mode: 'invalid',
      error: error instanceof Error ? error.message : 'Supabase configuration is invalid.',
    };
  }
}

export const backendConfiguration = createBackendConfiguration();
