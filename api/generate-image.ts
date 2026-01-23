import { GoogleGenerativeAI } from "@google/generative-ai";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { prompt, modelImage, productImages, quality, aspectRatio } = req.body;

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-pro-image-preview",
    });

    const parts = [{ text: prompt }];

    // TODO: nếu cần, xử lý image base64 ở đây (server-side)

    const result = await model.generateContent({
      contents: [{ role: "user", parts }],
      generationConfig: {
        imageSize: quality,
        aspectRatio,
      },
    });

    res.status(200).json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Image generation failed" });
  }
}
