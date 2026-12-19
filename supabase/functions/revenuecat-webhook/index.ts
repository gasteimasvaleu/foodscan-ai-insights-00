import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-app-platform, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const log = (msg: string, data?: unknown) => {
  const extra = data ? ` - ${JSON.stringify(data)}` : '';
  console.log(`[RevenueCat Webhook] ${msg}${extra}`);
};

const isValidUUID = (s: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate authorization
    // iPhone e Android são projetos separados no RevenueCat, cada um com a sua senha.
    const webhookSecrets = [
      Deno.env.get("REVENUECAT_WEBHOOK_SECRET"),
      Deno.env.get("REVENUECAT_WEBHOOK_SECRET_GOOGLE"),
    ].map((s) => s?.trim()).filter(Boolean);
    if (webhookSecrets.length) {
      const authHeader = req.headers.get("authorization");
      if (!webhookSecrets.some((s) => authHeader === `Bearer ${s}`)) {
        console.error("[RevenueCat Webhook] Invalid authorization header");
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    const body = await req.json();
    const event = body.event;

    if (!event) {
      return new Response(JSON.stringify({ error: "No event" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const eventType: string = event.type;
    const appUserId: string = event.app_user_id;
    const expirationDate = event.expiration_at_ms
      ? new Date(event.expiration_at_ms).toISOString()
      : null;
    const originalTransactionId: string | null =
      event.original_transaction_id || event.transaction_id || null;

    const provider = event.store === "PLAY_STORE" ? "google" : "apple";

    log(`Event: ${eventType}`, { user: appUserId, exp: expirationDate, txn: originalTransactionId });

    if (!appUserId) {
      return new Response(JSON.stringify({ error: "No app_user_id" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Determine subscription state based on event type
    let subscribed = true;
    let subscriptionStatus = "active";

    // TRANSFER: subscription moved between app users -> deactivate old owners
    if (eventType === "TRANSFER") {
      const from: string[] = (event.transferred_from || []).filter(isValidUUID);
      for (const uid of from) {
        await supabaseClient.from("subscribers").update({
          subscribed: false, subscription_status: "transferred", transaction_id: null,
          updated_at: new Date().toISOString(),
        }).eq("user_id", uid).in("payment_provider", ["apple", "google"]);
      }
      log("Transfer processed", { from, to: event.transferred_to });
      return new Response(JSON.stringify({ success: true }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    switch (eventType) {
      case "INITIAL_PURCHASE":
      case "RENEWAL":
      case "UNCANCELLATION":
      case "PRODUCT_CHANGE":
        subscribed = true;
        subscriptionStatus = "active";
        break;
      case "CANCELLATION":
        // Keep active until expiration
        subscribed = true;
        subscriptionStatus = "cancelled";
        break;
      case "EXPIRATION":
        subscribed = false;
        subscriptionStatus = "expired";
        break;
      case "BILLING_ISSUE":
        subscribed = true;
        subscriptionStatus = "pending";
        break;
      case "REFUND":
        subscribed = false;
        subscriptionStatus = "expired";
        break;
      default:
        log(`Unhandled event type: ${eventType}`);
        return new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }

    const isAnonymous = appUserId.startsWith("$RCAnonymousID:");
    const isUUID = isValidUUID(appUserId);

    const updateData: Record<string, unknown> = {
      subscribed,
      subscription_status: subscriptionStatus,
      subscription_tier: "Premium",
      payment_provider: provider,
      product_source: "revenuecat",
      transaction_id: originalTransactionId,
      updated_at: new Date().toISOString(),
    };
    if (expirationDate) {
      updateData.subscription_end = expirationDate;
    }

    if (isUUID) {
      // ─── Known user (real UUID) ───
      log(`Processing for known user: ${appUserId}`);

      const { data: existing } = await supabaseClient
        .from("subscribers")
        .select("id, payment_provider, product_source, subscribed, subscription_end")
        .eq("user_id", appUserId)
        .maybeSingle();

      if (existing && (existing.payment_provider === "manual" || existing.product_source === "lifetime")) {
        log("Skipping manual/lifetime record", { appUserId });
      } else if (
        existing && !subscribed && existing.subscribed && existing.payment_provider !== provider &&
        existing.subscription_end && new Date(existing.subscription_end) > new Date()
      ) {
        // O fim da assinatura de uma loja não derruba a que está ativa na outra.
        log("Keeping active subscription from another store", { appUserId, store: provider });
      } else if (existing) {
        const { error } = await supabaseClient
          .from("subscribers")
          .update(updateData)
          .eq("user_id", appUserId);
        if (error) {
          log("Update error", error);
          return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
      } else {
        // Try to find user email from auth
        let email = `user_${appUserId}@revenuecat.local`;
        try {
          const { data: authUser } =
            await supabaseClient.auth.admin.getUserById(appUserId);
          if (authUser?.user?.email) {
            email = authUser.user.email;
          }
        } catch (e) {
          log("Could not fetch auth user email", e);
        }

        const { error } = await supabaseClient.from("subscribers").insert({
          user_id: appUserId,
          email,
          ...updateData,
        });
        if (error) {
          log("Insert error", error);
          return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
      }

      log(`Successfully processed ${eventType} for ${appUserId}`);
    } else if (isAnonymous) {
      // Never store ownerless subscriptions: only the signed-in user's server sync can claim it.
      log("Anonymous purchase ignored (no orphan record)", { txn: originalTransactionId });
    } else {
      log(`Unknown app_user_id format, skipping: ${appUserId}`);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[RevenueCat Webhook] Error:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
