export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { subtotal, country = 'FR' } = await req.json();
    if (!subtotal || subtotal <= 0) {
      return new Response(JSON.stringify({ taxCents: 0, taxRate: 0, success: true }), { headers: { 'Content-Type': 'application/json', ...corsHeaders }});
    }
    // France VAT on pet food: 5.5% reduced rate (food)
    const rates: Record<string, number> = { FR: 5.5, BE: 6, DE: 7, ES: 10, IT: 4, NL: 9, GB: 0 };
    const taxRate = rates[country.toUpperCase()] ?? 5.5;
    const taxCents = Math.round(subtotal * (taxRate / 100));
    return new Response(JSON.stringify({ taxCents, taxRate, success: true }), { headers: { 'Content-Type': 'application/json', ...corsHeaders }});
  } catch (error) {
    return new Response(JSON.stringify({ taxCents: 0, taxRate: 0, success: false, error: error.message }), { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders }});
  }
});
