// Supabase Edge Function: delete-user-account
// Allows a signed-in user to delete their own account,
// or an approved admin to delete another user's account completely (Auth + profiles).
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
      return jsonResponse({ error: 'Server configuration is incomplete.' }, 500);
    }

    const authHeader = req.headers.get('Authorization') ?? '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      return jsonResponse({ error: 'Missing Authorization token.' }, 401);
    }

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser(token);
    if (userError || !userData?.user) {
      return jsonResponse({ error: 'Invalid or expired session.' }, 401);
    }

    const caller = userData.user;
    const payload = await req.json().catch(() => ({}));
    const requestedTargetId = String(payload?.targetUserId || '').trim();
    const targetUserId = requestedTargetId || caller.id;

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    if (targetUserId !== caller.id) {
      const { data: callerProfile, error: profError } = await adminClient
        .from('profiles')
        .select('role, status')
        .eq('id', caller.id)
        .maybeSingle();

      if (profError || !callerProfile || callerProfile.role !== 'admin') {
        return jsonResponse({ error: 'Only admins can delete other accounts.' }, 403);
      }
    }

    // Delete auth user (cascades to profiles and related records)
    const { error: deleteAuthError } = await adminClient.auth.admin.deleteUser(targetUserId);
    if (deleteAuthError) {
      return jsonResponse({ error: deleteAuthError.message || 'Failed to delete auth user.' }, 400);
    }

    // Defensive cleanup in case profiles row remains
    await adminClient.from('profiles').delete().eq('id', targetUserId);

    return jsonResponse({ ok: true, deletedUserId: targetUserId });
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Unexpected server error.' }, 500);
  }
});
