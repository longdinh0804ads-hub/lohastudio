
import type { Option } from './types';

export const MODE_OPTIONS: Option[] = [
  { value: 'virtualTryOn', label: 'Virtual Try-On' },
  { value: 'productIsolation', label: 'Product Isolation' },
];

export const QUALITY_OPTIONS: Option[] = [
  { value: '1K', label: '1K (Standard)' },
  { value: '2K', label: '2K (High Quality)' },
  { value: '4K', label: '4K (Ultra HD)' },
];

export const ASPECT_RATIO_OPTIONS: Option[] = [
  { value: '9:16', label: 'Portrait (9:16)' },
  { value: '1:1', label: 'Square (1:1)' },
  { value: '16:9', label: 'Landscape (16:9)' },
];

export const BACKGROUND_OPTIONS: Option[] = [
  { value: 'Keep Original', label: 'Keep Original' },
  { value: 'Coffee Shop', label: 'Chill Coffee Shop' },
  { value: 'Bedroom', label: 'Sunny Bedroom' },
  { value: 'Street View', label: 'City Street' },
  { value: 'Tết View', label: 'Vietnamese Tết' },
  { value: 'Studio White', label: 'Studio White' },
];

export const HOLDING_POSE_OPTIONS: Option[] = [
    { value: 'none', label: 'None (Wear Only)' },
    { value: 'twoHands', label: 'Hold with Two Hands' },
    { value: 'oneHand', label: 'Hold with One Hand' },
];
