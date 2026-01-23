
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { editImageFromApi } from '../services/geminiService';

interface EditingToolsProps {
  initialImage: string;
  onImageUpdate: (image: string | null) => void;
  setIsKeyReady: (isReady: boolean) => void;
}

// Reusable slider component
const FilterSlider: React.FC<{
    label: string;
    id: string;
    min: number;
    max: number;
    value: number;
    onChange: (value: number) => void;
    unit: string;
}> = ({ label, id, min, max, value, onChange, unit }) => (
    <div className="flex items-center gap-2 sm:gap-4">
        <label htmlFor={id} className="text-sm font-medium text-gray-300 w-24 whitespace-nowrap">{label}</label>
        <input
            id={id}
            type="range"
            min={min}
            max={max}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <span className="text-sm text-gray-400 w-12 text-center">{value}{unit}</span>
    </div>
);


export const EditingTools: React.FC<EditingToolsProps> = ({ initialImage, onImageUpdate, setIsKeyReady }) => {
  const [currentImage, setCurrentImage] = useState(initialImage);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [hue, setHue] = useState(0);

  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setCurrentImage(initialImage);
    // Reset filters when a new image is loaded from props
    handleResetFilters();
  }, [initialImage]);

  const handleLengthenLegs = async () => {
    setIsEditing(true);
    setError(null);
    try {
      const prompt = "Analyze the person in this image. Photorealistically and subtly lengthen their legs to improve their proportions, as if taken from a slightly lower angle. The change should be natural and unnoticeable. Maintain the original background, clothing, and overall image quality.";
      const editedImage = await editImageFromApi(currentImage, prompt);
      setCurrentImage(editedImage);
      onImageUpdate(editedImage);
    } catch (e: any) {
      if (e.message === 'API_KEY_ERROR') {
        setError("Your API Key is invalid. Please select a new one.");
        setIsKeyReady(false);
      } else {
        setError(e.message || 'Failed to apply edit.');
      }
    } finally {
      setIsEditing(false);
    }
  };
  
  const handleResetFilters = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setHue(0);
  };


  const handleDownload = useCallback(() => {
    const img = imageRef.current;
    if (!img) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) hue-rotate(${hue}deg)`;
    ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight);

    const link = document.createElement('a');
    link.download = 'loha-studio-pro-edited.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, [brightness, contrast, saturation, hue]);

  const imageFilterStyle = {
      filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) hue-rotate(${hue}deg)`,
      transition: 'filter 0.1s linear'
  };

  return (
    <div className="w-full h-full flex flex-col gap-4 items-center">
      <div className="relative w-full flex-grow flex items-center justify-center">
        <img
          ref={imageRef}
          crossOrigin="anonymous" 
          src={currentImage}
          alt="Generated result"
          className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
          style={imageFilterStyle}
        />
        {isEditing && (
            <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center rounded-lg">
                <svg className="animate-spin h-8 w-8 text-white mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="text-white font-semibold">Applying edits...</span>
            </div>
        )}
      </div>

      {error && <p className="text-red-400 text-sm text-center">{error}</p>}
      
      <div className="w-full bg-gray-700/50 p-4 rounded-lg space-y-3">
        <FilterSlider label="Độ sáng" id="brightness" min={50} max={150} value={brightness} onChange={setBrightness} unit="%" />
        <FilterSlider label="Tương phản" id="contrast" min={50} max={150} value={contrast} onChange={setContrast} unit="%" />
        <FilterSlider label="Độ bão hoà" id="saturation" min={0} max={200} value={saturation} onChange={setSaturation} unit="%" />
        <FilterSlider label="Tông màu" id="hue" min={-90} max={90} value={hue} onChange={setHue} unit="°" />
        
        <hr className="border-gray-600 !my-4" />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
             <button
                onClick={handleLengthenLegs}
                disabled={isEditing}
                className="w-full text-center bg-gray-600 hover:bg-purple-600 disabled:bg-gray-800 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
                Lengthen Legs
            </button>
            <button
                onClick={handleResetFilters}
                disabled={isEditing}
                className="w-full text-center bg-gray-600 hover:bg-yellow-600 disabled:bg-gray-800 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
                Reset Filters
            </button>
            <button
              onClick={handleDownload}
              disabled={isEditing}
              className="w-full text-center bg-green-600 hover:bg-green-700 disabled:bg-gray-800 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
              Download
            </button>
        </div>
      </div>
    </div>
  );
};
