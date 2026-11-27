export default async function handler(req, res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        return res.status(200).end();
    }

    if (req.method !== "POST") {
        return res.status(405).json({
            error: "Method not allowed"
        });
    }

    try {
        const apiKey = process.env.OPENAI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                error: "OPENAI_API_KEY is not configured."
            });
        }

        const {
            model,
            instructions,
            input
        } = req.body || {};

        if (!input) {
            return res.status(400).json({
                error: "Missing input."
            });
        }

        const response = await fetch(
            "https://api.openai.com/v1/responses",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + apiKey
                },
                body: JSON.stringify({
                    model: model || "gpt-6.2-astra",
                    instructions: instructions || "",
                    input: input
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                error:
                    data?.error?.message ||
                    "OpenAI request failed."
            });
        }

        return res.status(200).json({
            output_text: data.output_text || ""
        });

    } catch (error) {
        return res.status(500).json({
            error:
                "Backend error: " +
                error.message
        });
    }
}
