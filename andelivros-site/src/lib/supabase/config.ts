export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Sem as chaves do Supabase o projeto roda em "modo demonstração". */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
