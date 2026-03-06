// helpers/aiClient.helper.ts
import axios from "axios";

export async function callAI(prompt: string): Promise<any> {
  /**
   * This project already uses an external AI service via `AI_EXTERNAL_API_URL`.
   * We'll use the same pattern here for question generation.
   *
   * If you don't have an external AI service, you can use a direct LLM provider.
   * Implemented: Groq (has a free tier; you bring your own API key).
   * Configure:
   * - GROQ_API_KEY=...
   * - GROQ_MODEL=llama-3.1-70b-versatile (optional)
   *
   * Configure:
   * - AI_EXTERNAL_API_URL=https://<your-ai-service-host>
   * - AI_QUESTIONNAIRE_GENERATE_PATH=/questionnaire/generate   (optional)
   *
   * Expected response shape from AI service (either directly or nested in `data`):
   * { "questions": [ { "question_text": "...", "options": [ { "text":"..","is_correct":true } ] } ] }
   */
  const baseUrl = process.env.AI_EXTERNAL_API_URL;
  const path = process.env.AI_QUESTIONNAIRE_GENERATE_PATH || "/questionnaire/generate";
  const groqKey = process.env.GROQ_API_KEY;
  const groqModel = process.env.GROQ_MODEL || "llama-3.1-70b-versatile";

  const maybeJsonParse = (x: any) => {
    if (typeof x !== "string") return x;
    try {
      return JSON.parse(x);
    } catch {
      return x;
    }
  };

  // 1) Prefer external AI microservice if configured.
  if (baseUrl) {
    const url = `${baseUrl}${path}`;
    try {
      const response = await axios.post(
        url,
        { prompt },
        { headers: { "Content-Type": "application/json" } }
      );

      // Support either `{questions:...}` OR `{data:{questions:...}}` OR raw JSON string.
      const body = maybeJsonParse(response.data);
      const normalized = body?.questions ? body : body?.data ? body.data : body;

      return normalized;
    } catch (err: any) {
      const status = err?.response?.status;
      const data = err?.response?.data;
      throw new Error(
        `External AI call failed (${status ?? "unknown"}). Check AI_EXTERNAL_API_URL/AI_QUESTIONNAIRE_GENERATE_PATH. Details: ${typeof data === "string" ? data : JSON.stringify(data ?? {})}`
      );
    }
  }

  // 2) Otherwise use Groq directly if configured.
  if (groqKey) {
    try {
      const response = await axios.post(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          model: groqModel,
          temperature: 0.7,
          messages: [
            {
              role: "system",
              content:
                "You are a JSON-only generator. Return ONLY valid JSON, no markdown, no explanation.",
            },
            { role: "user", content: prompt },
          ],
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${groqKey}`,
          },
        }
      );
    console.log("grk key ",groqKey)
      const text = response.data?.choices?.[0]?.message?.content;
      const parsed = maybeJsonParse(text);
      return parsed;
    } catch (err: any) {
      const status = err?.response?.status;
      const data = err?.response?.data;
      if (status === 401) {
        throw new Error(
          "Groq auth failed (401). Set a valid GROQ_API_KEY in your environment (no quotes/spaces)."
        );
      }
      throw new Error(
        `Groq call failed (${status ?? "unknown"}). Details: ${typeof data === "string" ? data : JSON.stringify(data ?? {})}`
      );
    }
  }

  // 3) If nothing configured, return a safe stub (so dev doesn't crash).
  return {
    questions: [
      {
        question_text:
          "Sample Question (configure AI_EXTERNAL_API_URL or GROQ_API_KEY)",
        options: [
          { text: "Option A", is_correct: false },
          { text: "Option B", is_correct: true },
          { text: "Option C", is_correct: false },
          { text: "Option D", is_correct: false },
        ],
      },
    ],
  };
}
