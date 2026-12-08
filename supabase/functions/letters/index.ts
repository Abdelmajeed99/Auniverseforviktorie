// Optional Supabase Edge Function (Deno) for submitting and reading 14-day letters
// Deploy with: supabase functions deploy letters
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const admin = createClient(supabaseUrl, serviceRoleKey);
  const url = new URL(req.url);

  if (req.method === 'POST' && url.pathname.endsWith('/submit')) {
    const payload = await req.json().catch(() => ({}));
    const body = typeof payload.body === 'string' ? payload.body.trim() : '';
    if (!body || body.length > 8000) {
      return new Response(JSON.stringify({ error: 'Invalid letter content' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data, error } = await admin
      .from('secret_letters')
      .insert({
        body,
        wax_seal: payload.waxSeal || 'crimson-rose',
        sender_mood: payload.senderMood || '',
      })
      .select('id, created_at, unlock_at, wax_seal')
      .single();

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ letter: data }), {
      status: 201,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ error: 'Not found' }), {
    status: 404,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
