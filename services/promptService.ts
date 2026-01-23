
import type { Mode, Background, HoldingPose } from '../types';

interface PromptOptions {
  userPrompt?: string;
  background?: Background;
  holdingPose?: HoldingPose;
}

const backgroundPrompts: Record<Background, string> = {
    'Keep Original': 'The background from the original model image MUST be preserved exactly as it is. Only the clothing on the model should be changed.',
    'Coffee Shop': 'The background is a serene and stylish coffee shop with soft, ambient lighting.',
    'Bedroom': 'The background is a bright and airy bedroom with beautiful, natural daylight streaming through a window.',
    'Street View': 'The background is a vibrant city street scene on a clear day with beautiful, natural sunlight.',
    'Tết View': 'The background is a festive scene decorated for Vietnamese Lunar New Year (Tết), with elements like apricot blossoms, red lanterns, and traditional decorations.',
    'Studio White': 'The background is a clean, seamless, professional studio white backdrop.',
};

const holdingPosePrompts: Record<HoldingPose, string> = {
    'none': '',
    'twoHands': 'The model should be holding the product with both hands, presenting it horizontally in front of their torso.',
    'oneHand': 'The model should be holding the product with one hand, presenting it horizontally off to one side of their body.',
};

export const generatePrompt = (mode: Mode, options: PromptOptions): string => {
  const { userPrompt = '', background = 'Studio White', holdingPose = 'none' } = options;
  let basePrompt = '';

  if (mode === 'virtualTryOn') {
    basePrompt = `
      **Task: Hyper-Realistic Virtual Try-On with Professional Photography Aesthetics**
      
      **Core Instructions:**
      1.  Use the provided image of a human model and the provided image(s) of clothing/accessory item(s).
      2.  Digitally and seamlessly fit the clothing item(s) onto the model in a completely natural and photorealistic way.
      3.  **Critical Constraint 1 (Model Integrity):** The model's original face, facial expression, pose, hair, and body shape MUST remain 100% identical to the source model image. DO NOT alter the model's appearance or generate a new face.
      4.  **Critical Constraint 2 (Product Integrity):** The clothing item(s) must retain 100% of their original color, texture, details, and design from the source product image(s).

      **Aesthetic & Realism Instructions:**
      5.  **Lighting and Shadowing:** The lighting on the model and new clothing must PERFECTLY match the environment's lighting source, direction, and color temperature. Generate realistic, soft shadows cast by the model and clothing onto the background, and self-shadows on the clothing itself, to create a cohesive and believable scene. The result must look like the model was physically present in that location.
      6.  **Image Quality:** The final output must be a high-resolution, hyper-realistic image with the sharpness, clarity, and depth of field characteristic of a professional photograph taken with a high-end DSLR camera (like a Sony a7 or Canon EOS R series). Avoid any signs of being an AI-generated image.
      
      **Background Instruction:**
      7.  ${backgroundPrompts[background]}
    `;

    if (holdingPose !== 'none') {
        basePrompt += `
      **Posing Instruction:**
      8. If the provided product is an accessory that can be held (e.g., a bag, a cosmetic item, a small home good), the model must hold it according to this instruction: "${holdingPosePrompts[holdingPose]}". If the product is an item of clothing meant to be worn (like a shirt or dress), place it on the model as usual and ignore this holding instruction.
      `;
    }

  } else if (mode === 'productIsolation') {
    basePrompt = `
      **Task: Professional Product Image Isolation & Enhancement with Studio Lighting**

      **Core Instructions:**
      1.  Analyze the provided product image(s). Identify the main fashion, cosmetic, or household product(s).
      2.  Expertly isolate the product(s) from the original image, completely removing the background and any human models or props.
      3.  Render the isolated product(s) as a high-fidelity, photorealistic image, NOT a 3D model. It should look like a real photo.
      4.  Place the rendered product(s) on a clean, seamless, professional studio white backdrop.
      5.  **Critical Constraint (Product Integrity):** It is absolutely essential to preserve 100% of the original product's details, texture, color, shape, and branding. The final image must be a perfect representation of the original item.

      **Aesthetic & Realism Instructions:**
      6.  **Studio Lighting:** Apply professional, multi-point studio lighting to the product. Create soft, natural-looking shadows cast by the product onto the white background to give it depth and prevent it from looking "pasted on". The lighting should highlight the product's texture and form.
      7.  **Image Quality:** The final result should be a stunning, commercial-quality product shot suitable for e-commerce or advertising. It must have the sharpness, clarity, and color accuracy of a photo taken with a high-end DSLR camera (like a Sony a7 or Canon EOS R series).
    `;
  }

  if (userPrompt) {
    basePrompt += `\n\n**User's Creative Direction:** "${userPrompt}"`;
  }

  return basePrompt.trim();
};
