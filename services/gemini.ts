
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || 'dummy';
const ai = new GoogleGenAI({ apiKey });

export const getMedicalConsultation = async (symptoms: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `You are an expert medical AI assistant. A user has reported the following symptoms: "${symptoms}". 
      Please provide:
      1. Potential conditions (with explicit disclaimer that this is not a diagnosis).
      2. Suggested specialist to consult.
      3. Immediate advice (lifestyle, first aid).
      4. Emergency red flags related to these symptoms.
      
      Format the response cleanly in Markdown. Keep it professional and empathetic.`,
      config: {
        temperature: 0.7,
        topP: 0.95,
      }
    });
    // response.text is a getter, use it directly
    return response.text || "Sorry, I couldn't analyze the symptoms at this time.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "An error occurred while consulting the medical AI.";
  }
};

export const summarizePatientHistory = async (history: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Please summarize the following patient medical history into a concise professional summary for a doctor's quick review:
      "${history}"
      Highlight: Current issues, Allergies, Chronic conditions, and Recent treatments.`,
    });
    // response.text is a getter, use it directly
    return response.text || "Could not summarize history.";
  } catch (error) {
    return "Error generating summary.";
  }
};
