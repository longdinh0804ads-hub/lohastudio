
import { GoogleGenAI } from '@google/genai';
import type { Part } from '@google/genai';
import type { ImageFile, ImageQuality, AspectRatio } from '../types';

function fileToGenerativePart(base64Data: string, mimeType: string): Part {
  return {
    inlineData: {
      data: base64Data.split(',')[1],
      mimeType,
    },
  };
}

export const generateImageFromApi = async (
  prompt: string,
  modelImage: ImageFile | undefined,
  productImages: ImageFile[],
  quality: ImageQuality,
  aspectRatio: AspectRatio,
): Promise<string> => {
  
  if (!process.env.API_KEY) {
      throw new Error("API_KEY environment variable not set.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const parts: Part[] = [{ text: prompt }];

  if (modelImage) {
    parts.push(fileToGenerativePart(modelImage.base64, modelImage.file.type));
  }
  productImages.forEach(img => {
    parts.push(fileToGenerativePart(img.base64, img.file.type));
  });

  const req = {
    model: 'gemini-3-pro-image-preview',
    contents: { parts },
    config: {
      imageConfig: {
        imageSize: quality,
        aspectRatio: aspectRatio,
      },
    },
  };

  const response = await ai.models.generateContent(req);

  const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);

  if (imagePart && imagePart.inlineData) {
    const base64String = imagePart.inlineData.data;
    const mimeType = imagePart.inlineData.mimeType;
    return `data:${mimeType};base64,${base64String}`;
  }

  throw new Error('No image was generated. The model may have refused the request. Check your prompt and images.');
};


export const editImageFromApi = async (
  imageBase64: string,
  prompt: string,
): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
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

  const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);

  if (imagePart && imagePart.inlineData) {
    const base64String = imagePart.inlineData.data;
    const newMimeType = imagePart.inlineData.mimeType;
    return `data:${newMimeType};base64,${base64String}`;
  }

  throw new Error('Image editing failed. The model may have refused the request.');
}
