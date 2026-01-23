
import type { ImageFile, ImageQuality, AspectRatio } from '../types';

async function handleApiResponse(response: Response, defaultErrorMessage: string): Promise<any> {
  // Nếu yêu cầu không thành công, chúng ta cần phân tích lỗi.
  if (!response.ok) {
    let errorText = `${defaultErrorMessage} (Status: ${response.status})`;
    try {
      // Server có thể đã gửi một đối tượng JSON với key 'error'.
      const errorData = await response.json();
      errorText = errorData.error || errorText;
    } catch (jsonError) {
      // Nếu phân tích JSON thất bại, phản hồi không phải là JSON.
      // Điều này thường xảy ra với các lỗi từ cơ sở hạ tầng (như trang lỗi 413 của Vercel).
      const rawResponse = await response.text();
      if (response.status === 413 || rawResponse.toLowerCase().includes('request entity too large')) {
        errorText = 'Lỗi: Hình ảnh tải lên quá lớn. Vui lòng sử dụng các tệp nhỏ hơn (tổng dung lượng nên dưới 4.5MB).';
      } else {
        // Đối với các lỗi khác, hiển thị một đoạn của phản hồi.
        errorText = `Đã xảy ra lỗi máy chủ không mong muốn: ${rawResponse.substring(0, 150)}`;
      }
    }
    throw new Error(errorText);
  }

  // Nếu phản hồi OK, nó phải là JSON hợp lệ từ API của chúng ta.
  try {
     return await response.json();
  } catch(e) {
      throw new Error("Không thể phân tích phản hồi thành công từ máy chủ. Vui lòng thử lại.");
  }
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

  const data = await handleApiResponse(response, 'Không thể tạo ảnh.');
  if (!data.imageUrl) {
      throw new Error("Tạo ảnh thành công nhưng không có URL hình ảnh được trả về.");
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

  const data = await handleApiResponse(response, 'Không thể chỉnh sửa ảnh.');
  if (!data.imageUrl) {
      throw new Error("Chỉnh sửa thành công nhưng không có URL hình ảnh được trả về.");
  }
  return data.imageUrl;
}
