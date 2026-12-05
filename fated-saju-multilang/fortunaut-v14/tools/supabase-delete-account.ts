// Supabase Edge Function "delete-account": deletes the calling member's login and, through the foreign key, their user_data row.
// Deploy: supabase functions deploy delete-account   (JWT verification on, the default)
// The app calls POST {SUPABASE_URL}/functions/v1/delete-account with the member's access token.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": Deno.env.get("APP_ORIGIN") ?? "*", // set APP_ORIGIN to the site, e.g. https://fortunaut.example
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });

  const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jwt) return new Response("Unauthorized", { status: 401, headers: cors });

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

  // Who is calling? Verify the token with the auth server rather than trusting its contents.
  const { data: who, error: whoErr } = await admin.auth.getUser(jwt);
  if (whoErr || !who?.user) return new Response("Unauthorized", { status: 401, headers: cors });

  const { error } = await admin.auth.admin.deleteUser(who.user.id); // user_data goes with it (on delete cascade)
  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });

  return new Response(JSON.stringify({ deleted: true }), { headers: { ...cors, "Content-Type": "application/json" } });
});
