import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-app-platform, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { to, message, userId } = await req.json();

    const twilioAccountSid = Deno.env.get('TWILIO_ACCOUNT_SID');
    const twilioAuthToken = Deno.env.get('TWILIO_AUTH_TOKEN');
    const twilioWhatsAppNumber = Deno.env.get('TWILIO_WHATSAPP_NUMBER');

    if (!twilioAccountSid || !twilioAuthToken || !twilioWhatsAppNumber) {
      throw new Error('Twilio credentials not configured');
    }

    // Normalize phone numbers - BOTH must have whatsapp: prefix
    // To: must have whatsapp: prefix
    let toNumber = to;
    if (!toNumber.startsWith('whatsapp:')) {
      // Add + if not present
      const cleanNumber = toNumber.startsWith('+') ? toNumber : `+${toNumber}`;
      toNumber = `whatsapp:${cleanNumber}`;
    }

    // From: must also have whatsapp: prefix
    let fromNumber = twilioWhatsAppNumber;
    if (!fromNumber.startsWith('whatsapp:')) {
      const cleanNumber = fromNumber.startsWith('+') ? fromNumber : `+${fromNumber}`;
      fromNumber = `whatsapp:${cleanNumber}`;
    }

    console.log('Sending WhatsApp message:', { from: fromNumber, to: toNumber });

    // Send message via Twilio
    const auth = btoa(`${twilioAccountSid}:${twilioAuthToken}`);
    const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${twilioAccountSid}/Messages.json`;

    const formBody = new URLSearchParams({
      From: fromNumber,
      To: toNumber,
      Body: message
    });

    const twilioResponse = await fetch(twilioUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: formBody
    });

    const twilioData = await twilioResponse.json();

    // Log resposta completa do Twilio
    console.log('📬 Twilio response status:', twilioResponse.status);
    console.log('📬 Twilio response data:', JSON.stringify(twilioData, null, 2));

    if (!twilioResponse.ok) {
      console.error('❌ Twilio error response:', twilioData);
      throw new Error(twilioData.message || 'Failed to send WhatsApp message');
    }

    // Log detalhes da mensagem
    console.log('✅ Message SID:', twilioData.sid);
    console.log('📊 Message status:', twilioData.status);
    console.log('💰 Price:', twilioData.price, twilioData.price_unit);
    console.log('🔢 Segments:', twilioData.num_segments);

    // Log outgoing message
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { error: insertError } = await supabase.from('whatsapp_messages').insert({
      user_id: userId,
      phone_number: to.replace('whatsapp:', ''),
      direction: 'outbound',
      message_type: 'text',
      content: message,
      status: twilioData.status || 'sent',
      metadata: { 
        sid: twilioData.sid,
        status: twilioData.status,
        price: twilioData.price,
        num_segments: twilioData.num_segments,
        date_created: twilioData.date_created
      }
    });

    if (insertError) {
      console.error('⚠️ Failed to log message to database:', insertError);
    }

    console.log('✅ WhatsApp message sent successfully:', twilioData.sid);

    return new Response(JSON.stringify({ success: true, sid: twilioData.sid }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error in whatsapp-send:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});