import { GoogleGenAI, Type } from "@google/genai";

const API_KEY = process.env.GEMINI_API_KEY;

const ai = new GoogleGenAI({ apiKey: API_KEY || "" });

export interface PlantDetails {
  commonName: string;
  scientificName: string;
  accuracy: number;
  description: string;
  care: {
    sunlight: string;
    watering: string;
    humidity: string;
    lifespan: string;
  };
  healthStatus: string;
  growthStage: string;
}

export async function identifyPlant(base64Image: string): Promise<PlantDetails> {
  const model = ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Image,
          },
        },
        {
          text: "Identify this plant and provide detailed care instructions. Return only a valid JSON object with the following fields: commonName, scientificName, accuracy (as a decimal between 0 and 1), description, care (object with sunlight, watering, humidity, lifespan), healthStatus, and growthStage. Ensure the tone is professional but accessible.",
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          commonName: { type: Type.STRING },
          scientificName: { type: Type.STRING },
          accuracy: { type: Type.NUMBER },
          description: { type: Type.STRING },
          care: {
            type: Type.OBJECT,
            properties: {
              sunlight: { type: Type.STRING },
              watering: { type: Type.STRING },
              humidity: { type: Type.STRING },
              lifespan: { type: Type.STRING },
            },
            required: ["sunlight", "watering", "humidity", "lifespan"],
          },
          healthStatus: { type: Type.STRING },
          growthStage: { type: Type.STRING },
        },
        required: ["commonName", "scientificName", "accuracy", "description", "care", "healthStatus", "growthStage"],
      },
    },
  });

  const response = await model;
  const text = response.text;
  if (!text) {
    throw new Error("Failed to get a response from Gemini.");
  }

  return JSON.parse(text) as PlantDetails;
}
