import axios from "axios";
export const openRouterJSON = async (prompt) => {
    const model = process.env.OPENROUTER_MODEL || "google/gemini-2.0-flash";
    try {
        const response = await axios.post("https://openrouter.ai/api/v1/chat/completions", {
            model,
            messages: [
                {
                    role: "user",
                    content: prompt
                }
            ],
        }, {
            headers: {
                "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
                "HTTP-Referer": "http://localhost:3000",
                "X-Title": "Email Assistant"
            }
        });
        return response.data.choices[0].message.content;
    }
    catch (err) {
        console.error("[OpenRouter] Error:", err?.response?.data || err);
        throw new Error("OpenRouter request failed.");
    }
};
//# sourceMappingURL=openrouterClient.js.map