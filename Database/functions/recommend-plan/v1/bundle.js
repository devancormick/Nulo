export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

async function fetchProducts(petType: string) {
  const productType = petType === 'dog' ? 'Dog Food' : 'Cat Food';
  const url = `${SUPABASE_URL}/rest/v1/ecom_products?status=eq.active&product_type=eq.${encodeURIComponent(productType)}&select=id,name,handle,description,price,sku,product_type,tags,metadata,images`;
  const res = await fetch(url, {
    headers: {
      apikey: SUPABASE_SERVICE_KEY!,
      Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`
    }
  });
  return await res.json();
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const gatewayApiKey = Deno.env.get("GATEWAY_API_KEY");
    if (!gatewayApiKey) throw new Error("Gateway API key not configured");

    const { pet } = await req.json();
    // pet: { name, pet_type, breed, age_years, weight_kg, activity_level, allergies[] }
    if (!pet?.pet_type) throw new Error("pet_type is required");

    const products = await fetchProducts(pet.pet_type);
    if (!Array.isArray(products) || products.length === 0) {
      return new Response(JSON.stringify({ error: 'No products available' }), {
        status: 404, headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    const catalog = products.map((p: any) => ({
      handle: p.handle,
      name: p.name,
      tags: p.tags || [],
      metadata: p.metadata || {},
      price_cents: p.price
    }));

    const systemPrompt = `You are a veterinary nutritionist for Hector Kitchen, a French premium pet food brand. You recommend the best recipe and personalized portion size based on the pet's profile. Always return ONLY a valid JSON object — no prose, no markdown.`;

    const userPrompt = `Pet profile:
- Name: ${pet.name || 'Pet'}
- Type: ${pet.pet_type}
- Breed: ${pet.breed || 'Unknown'}
- Age: ${pet.age_years} years
- Weight: ${pet.weight_kg} kg
- Activity level: ${pet.activity_level || 'medium'}
- Allergies: ${(pet.allergies || []).join(', ') || 'none'}

Available recipes (choose ONE):
${JSON.stringify(catalog, null, 2)}

Return JSON in this exact shape:
{
  "recommended_handle": "<one of the handles above>",
  "daily_portion_grams": <integer, between 80 and 800>,
  "reason": "<2-3 friendly sentences explaining why this recipe and portion fits this pet, addressed to the owner>"
}

Rules:
- Avoid any recipe whose tags or name contain an allergen the pet has.
- For dogs: roughly 25-30 g/kg/day for low activity, 30-40 g/kg/day for medium, 40-55 g/kg/day for high.
- For cats: roughly 40-60 g/kg/day adjusted for activity.
- Round daily_portion_grams to the nearest 10 g.`;

    const aiRes = await fetch('https://ai.gateway.fastrouter.io/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': gatewayApiKey
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.3
      })
    });

    const aiData = await aiRes.json();
    const content = aiData?.choices?.[0]?.message?.content || '';
    const cleaned = content.replace(/```json|```/g, '').trim();

    let parsed: any = null;
    try { parsed = JSON.parse(cleaned); } catch {
      // try to extract JSON block
      const m = cleaned.match(/\{[\s\S]*\}/);
      if (m) { try { parsed = JSON.parse(m[0]); } catch {} }
    }

    if (!parsed?.recommended_handle) {
      // Sensible fallback: first non-allergen product
      const allergens = (pet.allergies || []).map((a: string) => a.toLowerCase());
      const fallback = products.find((p: any) =>
        !allergens.some((a: string) => p.name.toLowerCase().includes(a) || (p.tags || []).some((t: string) => t.toLowerCase().includes(a)))
      ) || products[0];
      const dailyEstimate = Math.round((pet.weight_kg || 5) * (pet.pet_type === 'dog' ? 30 : 50) / 10) * 10;
      parsed = {
        recommended_handle: fallback.handle,
        daily_portion_grams: dailyEstimate,
        reason: `Based on ${pet.name || 'your pet'}'s profile, our team picked ${fallback.name} as a great everyday match.`
      };
    }

    const product = products.find((p: any) => p.handle === parsed.recommended_handle) || products[0];
    const daily = Math.max(60, Math.min(900, Math.round((parsed.daily_portion_grams || 0) / 10) * 10));
    const monthlyGrams = daily * 30;
    // Estimate monthly bag count: assume 3000g per dog bag, 1020g (12x85g) per cat box
    const bagSize = pet.pet_type === 'dog' ? 3000 : 1020;
    const monthlyPortions = Math.max(1, Math.ceil(monthlyGrams / bagSize));

    return new Response(JSON.stringify({
      success: true,
      product: {
        id: product.id,
        handle: product.handle,
        name: product.name,
        price_cents: product.price,
        image: product.images?.[0],
        description: product.description,
        metadata: product.metadata
      },
      daily_portion_grams: daily,
      monthly_portions: monthlyPortions,
      reason: parsed.reason
    }), { headers: { 'Content-Type': 'application/json', ...corsHeaders } });
  } catch (error: any) {
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
});
