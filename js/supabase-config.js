/* ==========================================================================
   Southwestern Reformed Seminary (SRS) - Supabase Client Configuration
   ========================================================================== */

(function () {
  const SUPABASE_URL = 'https://ikvjbuffyruueiqjzzty.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_owYAKXiyNDWQzY0IMrybrA_zU-ZGaTF';

  if (window.supabase && typeof window.supabase.createClient === 'function') {
    window.supabaseClient = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      }
    );
  } else {
    console.error('[SRS Auth] Supabase JS SDK failed to load.');
    window.supabaseClient = null;
  }
})();
