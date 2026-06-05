import { createClient } from '@supabase/supabase-js';

// RNF01 — o frontend usa apenas URL pública + anon key. Segredos (service role,
// JWT secret) vivem somente no backend.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // Não derruba o app em dev, mas avisa que a auth não funcionará.
  console.warn(
    '[supabase] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY ausentes — auth desabilitada.',
  );
}

export const supabase = createClient(supabaseUrl ?? '', supabaseAnonKey ?? '');
