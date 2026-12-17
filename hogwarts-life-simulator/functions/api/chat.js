// Cloudflare Pages Function. Configure a Workers AI binding named AI.
export async function onRequestPost({ request, env }) {
  if (!env.AI) {
    return new Response("AI binding is not configured.", { status: 503 });
  }
  let body;
  try { body = await request.json(); }
  catch { return new Response("Invalid request body.", { status: 400 }); }

  const { character, player, era, history = [], message } = body || {};
  if (!character?.name || !message || typeof message !== "string") {
    return new Response("Missing character or message.", { status: 400 });
  }

  const system = `You are writing an original, interactive Hogwarts fan-fiction roleplay.
You are playing ${character.name}. House: ${character.house}. Era: ${era}.
Character personality: ${character.bio}
The player's character is ${player?.name || "the player"}, nickname ${player?.nickname || ""}, house ${player?.house || "unknown"}, year ${player?.year || "unknown"}.
Stay in character. Write natural, specific dialogue with personality, humor, emotion, and occasional action/body-language beats. Do not speak or make decisions for the player. Do not claim to remember events that are not in the supplied conversation. Keep replies engaging but not excessively long. Let relationships develop gradually; do not instantly become romantically interested. Student romance must remain age-appropriate and non-explicit. Never reproduce passages from copyrighted books; use original dialogue.`;

  try {
    const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
      messages: [
        { role: "system", content: system },
        ...history.slice(-14),
        { role: "user", content: message }
      ],
      max_tokens: 350,
      temperature: 0.85
    });
    const reply = result?.response || result?.output?.[0]?.content?.[0]?.text;
    if (!reply) throw new Error("The AI model returned an empty response.");
    return Response.json({ reply });
  } catch (error) {
    return Response.json({ error: "AI request failed", detail: error.message }, { status: 502 });
  }
}