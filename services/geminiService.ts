
import type { ImageFile, ImageQuality, AspectRatio } from '../types';

async function handleApiResponse(response: Response, defaultErrorMessage: string): Promise<any> {
  // Nếu phản hồi thành công (status 200-299)
  if (response.ok) {
    try {
      // Nó phải là JSON hợp lệ từ API của chúng ta.
      return await response.json();
    } catch (e) {
      // Trường hợp này hiếm nhưng có thể xảy ra nếu server gửi status 200 OK với JSON không hợp lệ.
      throw new Error("Không thể phân tích phản hồi thành công từ máy chủ. Vui lòng thử lại.");
    }
  }

  // Nếu yêu cầu không thành công, body có thể là JSON hoặc văn bản/HTML thuần túy.
  // Chúng ta đọc body dưới dạng văn bản MỘT LẦN để tránh lỗi "body stream already read".
  const rawResponse = await response.text();
  let errorText = `${defaultErrorMessage} (Status: ${response.status})`;

  try {
    // Cố gắng phân tích văn bản dưới dạng JSON.
    const errorData = JSON.parse(rawResponse);
    // Nếu thành công, sử dụng thông báo lỗi cụ thể từ server.
    errorText = errorData.error || errorText;
  } catch (jsonError) {
    // Nếu phân tích JSON thất bại, phản hồi không phải là JSON.
    // Điều này xảy ra với các lỗi từ cơ sở hạ tầng (như trang báo lỗi 413 hoặc timeout của Vercel).
    if (response.status === 413 || rawResponse.toLowerCase().includes('request entity too large')) {
      errorText = 'Lỗi: Hình ảnh tải lên quá lớn. Vui lòng sử dụng các tệp nhỏ hơn (tổng dung lượng nên dưới 4.5MB).';
    } else {
      // Đối với các lỗi không phải JSON khác, hiển thị một đoạn của phản hồi.
      // Điều này sẽ hiển thị chính xác các lỗi như thông báo timeout của Vercel.
      errorText = `Đã xảy ra lỗi máy chủ không mong muốn: ${rawResponse.substring(0, 200)}`;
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
