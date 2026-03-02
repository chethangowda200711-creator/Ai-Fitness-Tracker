import { GoogleGenerativeAI, SchemaType, Part } from "@google/generative-ai";
import fs from "fs";

const ai = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "");


export const analyzeImage = async (filepath: string) => {

    try {
        const model = ai.getGenerativeModel({
            model: "gemini-1.5-flash",
            generationConfig: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: SchemaType.OBJECT,
                    properties: {
                        name: { type: SchemaType.STRING },
                        calories: { type: SchemaType.NUMBER },
                    }
                }
            }
        });

        const base64ImageFile = fs.readFileSync(filepath, {
            encoding: "base64",
        });

        const contents: Part[] = [
            {
                inlineData: {
                    mimeType: 'image/jpeg',
                    data: base64ImageFile,
                },
            },
            { text: "Extract the food name and calories from this image in a JSON object." }
        ];

        const result = await model.generateContent(contents);

        const response = await result.response;
        return JSON.parse(response.text());

    } catch (error) {
        console.log(error);
        throw error;
    }
}