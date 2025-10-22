
import { GoogleGenAI } from "@google/genai";
import type { Expense, TimeLog } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("Gemini API key not found. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const getAiSuggestions = async (expenses: Expense[], timeLogs: TimeLog[]): Promise<string> => {
  if (!API_KEY) {
    return "AI suggestions are unavailable. Please configure your Gemini API key.";
  }

  const prompt = `
    As an expert financial and productivity analyst, review the following personal data.
    Provide actionable insights and suggestions. Be concise, encouraging, and format your response as Markdown.

    - Identify the top 3 spending categories.
    - Suggest specific, realistic ways to save money based on spending habits.
    - Analyze the time tracking data to identify productive vs. potentially wasted time.
    - Offer suggestions for improving routines, like sleep or exercise consistency.
    - Conclude with a summary of potential savings and productivity gains, in the format: "You could save ~$X per month and reclaim ~Y hours for productive activities."

    **Expense Data (last 30 days):**
    ${JSON.stringify(expenses.slice(0, 50), null, 2)}

    **Time Log Data (last 7 days):**
    ${JSON.stringify(timeLogs.slice(0, 7), null, 2)}

    Now, provide your analysis.
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "An error occurred while generating AI suggestions. Please check the console for details.";
  }
};
