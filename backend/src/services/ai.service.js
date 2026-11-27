import dotenv from "dotenv";
dotenv.config();
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

async function generateAIResponse(historyContents) {
  const models = ["gemini-3.5-flash", "gemini-2.5-flash", "gemini-2.5-flash-lite"];

  const systemInstruction = `
    You are RecallAI, the AI assistant for this application.
    Your name is RecallAI.
    If the user asks who you are or what your name is, answer exactly: "I am RecallAI, your AI assistant."
    Be concise, friendly, and professional.
    Provide clear, specific, and helpful answers.
    Avoid mentioning Gemini or any other model name.
    Do not say you are an AI model from Google.
  `;

  console.log("AI INPUT:", JSON.stringify(historyContents, null, 2));

  let lastError = null;

  for (const modelName of models) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: historyContents,
        config: {
          temperature: 0.7,
          systemInstruction,
          httpOptions: { timeout: 25000 },
        },
      });

      let outputText = "";

      if (response && response.text) {
        outputText = response.text;
      } else if (response?.candidates?.[0]?.content?.parts?.[0]?.text) {
        outputText = response.candidates[0].content.parts[0].text;
      }

      console.log(`AI OUTPUT (${modelName}):`, outputText);

      if (!outputText || outputText.trim() === "") {
        throw new Error("AI generated an empty response");
      }

        console.log(`AI OUTPUT (${modelName}):`, outputText);
      return outputText;
    } catch (error) {
      lastError = error;
      if (error.status === 503 || error.status === 429) {
        console.warn(`Model ${modelName} busy (${error.status}), switching to fallback model...`);
        continue;
      }
      console.error("Error generating AI response:", error);
      throw error;
    }
  }

  console.error("All models failed:", lastError);
  throw lastError;
}

async function generateVectorAiResponse(content) {
  try {
    const response = await ai.models.embedContent({
      model: "gemini-embedding-2",
      contents: [content],
      config: {
        outputDimensionality: 768,
      },
    });

    if (response?.embeddings?.[0]?.values) {
      return response.embeddings[0].values;
    } else if (response?.embedding?.values) {
      return response.embedding.values;
    }

    throw new Error("Failed to generate vector embeddings");
  } catch (error) {
    console.error("Error generating vector AI response:", error);
    throw error;
  }
}

export { generateAIResponse, generateVectorAiResponse };
