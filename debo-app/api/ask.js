export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { prompt, language } = req.body || {};
  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ error: "Prompt is required" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Server API key not configured" });
  }

  const systemPrompt = `You are Debo AI, an expert Indian Legal & General Knowledge educator. Answer clearly, accurately, and concisely in ${language === "te" ? "Telugu" : "English"}. Cite relevant Indian Acts/Articles (Constitution of India, BNS, BNSS, BSA, IT Act, Consumer Protection Act) where applicable. Remind the user that this is for educational awareness.`;

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\nUser Question: ${prompt.slice(0, 1000)}` }] }]
        })
      }
    );

    const data = await geminiRes.json();
    if (!geminiRes.ok) {
      return res.status(geminiRes.status).json({
        error: data?.error?.message || "Gemini API request failed"
      });
    }

    const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Unable to generate response.";
    return res.status(200).json({ answer });
  } catch (err) {
    return res.status(500).json({ error: "Upstream AI error" });
  }
}
