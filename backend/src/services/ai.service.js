import dotenv from "dotenv";
dotenv.config();
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

async function generateAIResponse(historyContents) {
  try {
    console.log("AI INPUT:", JSON.stringify(historyContents, null, 2));

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: historyContents, 
    });

    let outputText = "";

    // 1. सबसे पहले सीधे .text प्रॉपर्टी चेक करें (नया SDK इसे सपोर्ट करता है)
    if (response && response.text) {
      outputText = response.text;
    } 
    // 2. अगर वो नहीं मिलता, तो कैंडिडेट्स ऐरे के पहले इंडेक्स [0] से डेटा निकालें
    else if (response?.candidates?.[0]?.content?.parts?.[0]?.text) {
      outputText = response.candidates[0].content.parts[0].text;
    }

    console.log("AI OUTPUT:", outputText);

    if (!outputText || outputText.trim() === "") {
      throw new Error("AI generated an empty response");
    }

    return outputText;
  } catch (error) {
    console.error("Error generating AI response:", error);
    throw error;
  }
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
    
    // एम्बेडिंग रिस्पॉन्स को सुरक्षित तरीके से हैंडल करना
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
