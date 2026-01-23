
import type { ImageFile, ImageQuality, AspectRatio } from '../types';

export const generateImageFromApi = async (
  prompt: string,
  modelImage: ImageFile | undefined,
  productImages: ImageFile[],
  quality: ImageQuality,
  aspectRatio: AspectRatio,
): Promise<string> => {
  
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt,
      modelImage,
      productImages,
      quality,
      aspectRatio,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Failed to generate image.');
  }

  return data.imageUrl;
};


export const editImageFromApi = async (
  imageBase64: string,
  prompt: string,
): Promise<string> => {
  const response = await fetch('/api/edit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      imageBase64,
      prompt,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Failed to edit image.');
  }

  return data.imageUrl;
}
