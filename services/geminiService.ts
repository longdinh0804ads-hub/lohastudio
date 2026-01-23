
import type { ImageFile, ImageQuality, AspectRatio } from '../types';

async function handleApiResponse(response: Response, defaultErrorMessage: string): Promise<any> {
    const rawResponse = await response.text();

    if (response.ok) {
        try {
            return JSON.parse(rawResponse);
        } catch (e) {
            throw new Error("Failed to parse successful response from server. Please try again.");
        }
    }

    let errorText = `${defaultErrorMessage} (Status: ${response.status})`;

    try {
        const errorData = JSON.parse(rawResponse);
        errorText = errorData.error || errorText;
    } catch (jsonError) {
        if (response.status === 504 || rawResponse.includes('FUNCTION_INVOCATION_TIMEOUT')) {
            errorText = 'The image generation process timed out. This often happens with high-quality settings (2K/4K) on the free plan. Please try a lower quality setting or try again later.';
        } else if (response.status === 413 || rawResponse.toLowerCase().includes('request entity too large')) {
            errorText = 'Error: The uploaded images are too large. Please use smaller files (total size should be under 4.5MB).';
        } else {
            errorText = `An unexpected server error occurred: ${rawResponse.substring(0, 200)}`;
        }
    }
  
    throw new Error(errorText);
}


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

  const data = await handleApiResponse(response, 'Failed to generate image.');
  if (!data.imageUrl) {
      throw new Error("Image generation succeeded but no image URL was returned.");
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

  const data = await handleApiResponse(response, 'Failed to edit image.');
  if (!data.imageUrl) {
      throw new Error("Editing succeeded but no image URL was returned.");
  }
  return data.imageUrl;
}
