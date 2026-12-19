// ============================================================================
// Southwestern Reformed Seminary (SRS) - Bunny Stream TUS Upload Initializer
// Supabase Edge Function: bunny-upload-init
//
// Required Secrets (Supabase Dashboard -> Edge Functions -> Secrets):
//   - BUNNY_LIBRARY_ID      (e.g. 847595)
//   - BUNNY_STREAM_API_KEY  (Bunny Stream Library -> API -> API Key)
//
// Security:
//   - Only authenticated, approved faculty or admin users can create uploads.
//   - The Bunny Stream API key never leaves the server.
// ============================================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return jsonResponse({ error: 'Missing Authorization header' }, 401);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
    if (!supabaseUrl || !supabaseAnonKey) {
      return jsonResponse({ error: 'Supabase environment not configured' }, 500);
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData?.user) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    const { data: profile, error: profErr } = await supabase
      .from('profiles')
      .select('role, status')
      .eq('id', userData.user.id)
      .maybeSingle();

    if (
      profErr ||
      !profile ||
      profile.status !== 'approved' ||
      !['faculty', 'admin'].includes(profile.role)
    ) {
      return jsonResponse({ error: 'Forbidden: approved faculty or admin required' }, 403);
    }

    const libraryId = (Deno.env.get('BUNNY_LIBRARY_ID') || '').trim();
    const apiKey = (Deno.env.get('BUNNY_STREAM_API_KEY') || '').trim();
    if (!libraryId || !apiKey) {
      return jsonResponse(
        { error: 'Missing BUNNY_LIBRARY_ID or BUNNY_STREAM_API_KEY secret' },
        500
      );
    }

    const payload = await req.json().catch(() => ({}));
    const action = String(payload?.action || 'init').trim();

    // Optional Action 2: Trigger Bunny Stream Auto-Captions (Transcribe)
    if (action === 'transcribe') {
      const videoId = String(payload?.videoId || '').trim();
      if (!videoId) {
        return jsonResponse({ error: 'videoId is required' }, 400);
      }
      const sourceLanguage = String(payload?.sourceLanguage || 'ko').trim() || 'ko';
      const rawTargets = Array.isArray(payload?.targetLanguages) ? payload.targetLanguages : [];
      const targetLanguages = rawTargets
        .map((c: unknown) => String(c || '').trim().toLowerCase())
        .filter((c: string) => /^[a-z]{2}$/.test(c));

      const trRes = await fetch(
        `https://video.bunnycdn.com/library/${encodeURIComponent(libraryId)}/videos/${encodeURIComponent(videoId)}/transcribe`,
        {
          method: 'POST',
          headers: {
            AccessKey: apiKey,
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            sourceLanguage,
            targetLanguages
          })
        }
      );

      if (!trRes.ok) {
        const errText = await trRes.text().catch(() => '');
        return jsonResponse(
          { error: `Bunny transcribe failed (${trRes.status}): ${errText}` },
          502
        );
      }

      return jsonResponse({ ok: true, videoId, targetLanguages });
    }

    const title = String(payload?.title || '').trim();
    if (!title) {
      return jsonResponse({ error: 'Lecture title is required' }, 400);
    }

    const createRes = await fetch(
      `https://video.bunnycdn.com/library/${encodeURIComponent(libraryId)}/videos`,
      {
        method: 'POST',
        headers: {
          AccessKey: apiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({ title })
      }
    );

    if (!createRes.ok) {
      const errText = await createRes.text().catch(() => '');
      return jsonResponse(
        { error: `Bunny create video failed (${createRes.status}): ${errText}` },
        502
      );
    }

    const created = await createRes.json();
    const videoId = String(created?.guid || '').trim();
    if (!videoId) {
      return jsonResponse({ error: 'Bunny did not return a video guid' }, 502);
    }

    // Signature format required by Bunny TUS upload:
    // sha256(libraryId + apiKey + expirationTime + videoId)
    const expirationTime = Math.floor(Date.now() / 1000) + 3600;
    const signature = await sha256Hex(`${libraryId}${apiKey}${expirationTime}${videoId}`);
    const embedUrl = `https://player.mediadelivery.net/embed/${encodeURIComponent(libraryId)}/${encodeURIComponent(videoId)}?autoplay=false&preload=true&responsive=true`;

    return jsonResponse({
      videoId,
      libraryId,
      expirationTime,
      signature,
      embedUrl
    });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Unexpected server error' },
      500
    );
  }
});
