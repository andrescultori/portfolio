// Supabase Edge Function: publish-site
//
// Called from admin.html's "Publicar site" control (js/admin.js, publishSite())
// via supabaseClient.functions.invoke("publish-site", { body: { target } }).
// supabase-js automatically attaches the caller's session as a Bearer token
// in the Authorization header, which is what this function uses to find out
// who is calling (via auth.getUser()) and whether they're allowed to publish
// (via the existing public.is_portfolio_admin() RPC, same check the rest of
// the admin panel relies on for RLS). Deploy and manage this function with
// the Supabase CLI — see README.md's "Build e deploy" section for the exact
// commands (deploy + secrets).
//
// Required secrets (set with `supabase secrets set`, not committed anywhere):
//   CF_DEPLOY_HOOK_PREVIEW     Cloudflare Pages deploy hook URL for the
//                              `preview` branch (PREVIEW_HOME=1 build).
//   CF_DEPLOY_HOOK_PRODUCTION  Cloudflare Pages deploy hook URL for `main`
//                              (production — still shows the "under
//                              construction" placeholder until
//                              HOME_UNDER_CONSTRUCTION is removed).
// SUPABASE_URL and SUPABASE_ANON_KEY are provided automatically by the
// Supabase Edge Functions runtime — no need to set them.

import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const DEPLOY_HOOKS: Record<string, string | undefined> = {
  preview: Deno.env.get("CF_DEPLOY_HOOK_PREVIEW"),
  production: Deno.env.get("CF_DEPLOY_HOOK_PRODUCTION"),
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "content-type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS_HEADERS });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  let body: { target?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }

  const target = body.target;
  if (target !== "preview" && target !== "production") {
    return json({ error: "invalid_target" }, 400);
  }

  const hookUrl = DEPLOY_HOOKS[target];
  if (!hookUrl) {
    return json({ error: "deploy_hook_not_configured", target }, 500);
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return json({ error: "unauthorized" }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const callerClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false },
  });

  const { data: userData, error: userError } = await callerClient.auth.getUser();
  if (userError || !userData?.user) return json({ error: "unauthorized" }, 401);

  const { data: isAdmin, error: adminError } = await callerClient.rpc("is_portfolio_admin");
  if (adminError) return json({ error: "admin_check_failed", detail: adminError.message }, 500);
  if (!isAdmin) return json({ error: "forbidden" }, 403);

  let hookResponse: Response;
  try {
    hookResponse = await fetch(hookUrl, { method: "POST" });
  } catch (err) {
    return json({ error: "deploy_hook_unreachable", detail: String(err) }, 502);
  }

  if (!hookResponse.ok) {
    const detail = await hookResponse.text().catch(() => "");
    return json({ error: "deploy_hook_failed", status: hookResponse.status, detail }, 502);
  }

  return json({ ok: true, target, startedAt: new Date().toISOString() });
});
