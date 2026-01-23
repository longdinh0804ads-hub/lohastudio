
export type Mode = 'virtualTryOn' | 'productIsolation';

export type ImageQuality = '1K' | '2K' | '4K';

export type AspectRatio = '16:9' | '1:1' | '9:16';

export type Background = 'Keep Original' | 'Coffee Shop' | 'Bedroom' | 'Street View' | 'Tết View' | 'Studio White';

export type HoldingPose = 'none' | 'twoHands' | 'oneHand';

export interface ImageFile {
  id: string;
  base64: string;
  file: File;
  type: 'model' | 'product';
}

export interface Option {
  value: string;
  label: string;
}
