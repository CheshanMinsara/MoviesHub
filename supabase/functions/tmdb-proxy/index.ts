import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const TMDB_API_KEY = Deno.env.get('TMDB_API_KEY')?.trim();
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    if (!TMDB_API_KEY) {
      console.error('TMDB_API_KEY is not set');
      return new Response(
        JSON.stringify({ error: 'Server misconfiguration: TMDB_API_KEY missing' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const url = new URL(req.url);
    const endpoint = url.searchParams.get('endpoint');

    if (!endpoint) {
      return new Response(
        JSON.stringify({ error: 'Missing endpoint parameter' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const tmdbUrl = new URL(`${TMDB_BASE_URL}${endpoint}`);
    url.searchParams.forEach((value, key) => {
      if (key !== 'endpoint') tmdbUrl.searchParams.append(key, value);
    });
    tmdbUrl.searchParams.append('api_key', TMDB_API_KEY);

    console.log('Fetching:', tmdbUrl.toString().replace(TMDB_API_KEY, '***'), 'keylen:', TMDB_API_KEY.length);
    
    let response: Response | null = null;
    let lastErr: unknown = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        response = await fetch(tmdbUrl.toString(), {
          headers: {
            'Accept': 'application/json',
            'Accept-Encoding': 'identity',
            'User-Agent': 'MoviesHub-Proxy/1.0',
          },
        });
        break;
      } catch (e) {
        lastErr = e;
        console.error(`fetch attempt ${attempt + 1} failed:`, e instanceof Error ? `${e.name}: ${e.message}` : String(e));
        await new Promise((r) => setTimeout(r, 200 * (attempt + 1)));
      }
    }
    if (!response) throw lastErr ?? new Error('fetch failed');
    console.log('Got response, status:', response.status);
    let text = '';
    try {
      text = await response.text();
    } catch (e) {
      console.error('text() failed:', e instanceof Error ? `${e.name}: ${e.message}` : String(e));
      throw e;
    }
    console.log('TMDB bytes:', text.length);

    if (!response.ok) {
      console.error(`TMDB ${response.status} for ${endpoint}:`, text.slice(0, 300));
    }

    // Return raw text if it's JSON, otherwise wrap error
    let body = text;
    if (!text || text.trim() === '') {
      body = JSON.stringify({ error: 'Empty response from TMDB', status: response.status });
    }

    return new Response(body, {
      status: response.ok ? 200 : response.status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('tmdb-proxy error:', errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
