import { createClient } from "npm:@supabase/supabase-js@2";

/**
 * Exige uma pessoa com login. Devolve null quando está tudo certo,
 * ou a resposta 401 pronta para a função devolver.
 * A chave pública do app não passa: ela não pertence a nenhum usuário.
 */
export async function rejectIfNotSignedIn(
  req: Request,
  corsHeaders: Record<string, string>,
): Promise<Response | null> {
  const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (token) {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { auth: { persistSession: false } },
    );
    const { data, error } = await supabase.auth.getUser(token);
    if (!error && data.user) return null;
  }
  return new Response(
    JSON.stringify({ error: "unauthorized", message: "Entre na sua conta para usar a IA." }),
    { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
}
