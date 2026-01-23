
import { GoogleGenAI } from '@google/genai';
import type { Part } from '@google/genai';

// Helper function to convert base64 to a Part object
function fileToGenerativePart(base64Data: string, mimeType: string): Part {
  return {
    inlineData: {
      data: base64Data.split(',')[1],
      mimeType,
    },
  };
}

// Serverless function handler for editing images
export default async function handler(request: Request) {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: { 'Content-Type': 'application/json' } });
  }

  try {
    const { imageBase64, prompt } = await request.json();

    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'API key is not configured on the server.' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }

    const ai = new GoogleGenAI({ apiKey });
    const mimeType = imageBase64.substring(imageBase64.indexOf(":") + 1, imageBase64.indexOf(";"));

    const parts: Part[] = [
      { text: prompt },
      fileToGenerativePart(imageBase64, mimeType)
    ];

    const req = {
      model: 'gemini-3-pro-image-preview',
      contents: { parts },
    };

    const response = await ai.models.generateContent(req);
    
    if (!response.candidates || response.candidates.length === 0) {
        console.error('Gemini API returned no candidates for editing. Full response:', JSON.stringify(response, null, 2));
        const blockReason = response.promptFeedback?.blockReason;
        const safetyMessage = blockReason ? `The edit was blocked for safety reasons: ${blockReason}. Please adjust your prompt.` : 'The model did not return any edited content. Please try again.';
        return new Response(JSON.stringify({ error: safetyMessage }), { status: 500, headers: { 'Content-Type': 'application/json' }});
    }

    const imagePart = response.candidates[0]?.content?.parts?.find(part => part.inlineData);

    if (imagePart && imagePart.inlineData) {
      const base64String = imagePart.inlineData.data;
      const newMimeType = imagePart.inlineData.mimeType;
      const imageUrl = `data:${newMimeType};base64,${base64String}`;
      return new Response(JSON.stringify({ imageUrl }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    } else {
      return new Response(JSON.stringify({ error: 'Image editing failed. The response did not contain image data.' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
  } catch (error: any) {
    console.error("Error in /api/edit:", error);
    const message = error.message || 'An internal server error occurred.';
    return new Response(JSON.stringify({ error: `API Error: ${message}` }), { 
        status: 500,
        headers: { 'Content-Type': 'application/json' },
    });
  }
}
