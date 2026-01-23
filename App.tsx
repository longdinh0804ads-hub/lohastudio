
import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { OptionSelector } from './components/OptionSelector';
import { GeneratedImage } from './components/GeneratedImage';
import { ApiKeySelector } from './components/ApiKeySelector';
import type { AspectRatio, ImageQuality, Mode, Background, ImageFile, HoldingPose } from './types';
import { ASPECT_RATIO_OPTIONS, QUALITY_OPTIONS, BACKGROUND_OPTIONS, MODE_OPTIONS, HOLDING_POSE_OPTIONS } from './constants';
import { generatePrompt } from './services/promptService';
import { generateImageFromApi } from './services/geminiService';

// Fix: Define the AIStudio interface to resolve the TypeScript type conflict for window.aistudio.
interface AIStudio {
  hasSelectedApiKey: () => Promise<boolean>;
  openSelectKey: () => Promise<void>;
}

declare global {
  interface Window {
    aistudio: AIStudio;
  }
}

const App: React.FC = () => {
  const [mode, setMode] = useState<Mode>('virtualTryOn');
  const [images, setImages] = useState<ImageFile[]>([]);
  const [prompt, setPrompt] = useState('');
  const [quality, setQuality] = useState<ImageQuality>('1K');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [background, setBackground] = useState<Background>('Coffee Shop');
  const [holdingPose, setHoldingPose] = useState<HoldingPose>('none');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outputImage, setOutputImage] = useState<string | null>(null);

  const [isKeyReady, setIsKeyReady] = useState(false);
  const [isCheckingKey, setIsCheckingKey] = useState(true);

  useEffect(() => {
    const checkKey = async () => {
      setIsCheckingKey(true);
      try {
        if (window.aistudio) {
          const hasKey = await window.aistudio.hasSelectedApiKey();
          setIsKeyReady(hasKey);
        } else {
          // Fallback for local development or if script fails to load
          setIsKeyReady(!!process.env.API_KEY);
        }
      } catch (e) {
        console.error("Error checking for API key:", e);
        setIsKeyReady(false);
      } finally {
        setIsCheckingKey(false);
      }
    };
    checkKey();
  }, []);


  const handleGeneration = async () => {
    const modelImage = images.find(img => img.type === 'model');
    const productImages = images.filter(img => img.type === 'product');

    if (mode === 'virtualTryOn' && (!modelImage || productImages.length === 0)) {
      setError('Please upload a model image and at least one product image for Virtual Try-On.');
      return;
    }
    if (mode === 'productIsolation' && productImages.length === 0) {
      setError('Please upload at least one product image for Product Isolation.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setOutputImage(null);

    try {
      const fullPrompt = generatePrompt(mode, {
        userPrompt: prompt,
        background: background,
        holdingPose: holdingPose,
      });
      
      const generatedImage = await generateImageFromApi(
        fullPrompt, 
        modelImage, 
        productImages, 
        quality, 
        aspectRatio
      );
      
      setOutputImage(generatedImage);

    } catch (e: any) {
      console.error(e);
      // Special check for API key errors to re-trigger the selection dialog
      if (e.message === 'API_KEY_ERROR') {
        setError("Your API Key seems to be invalid. Please select a valid one to continue.");
        setIsKeyReady(false);
      } else {
        setError(e.message || 'An unknown error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isCheckingKey) {
    return (
        <div className="flex items-center justify-center min-h-screen">
            <h2 className="text-2xl font-bold text-purple-400 animate-pulse">Checking API Key...</h2>
        </div>
    );
  }

  if (!isKeyReady) {
      return <ApiKeySelector onKeySelected={() => {
          setIsKeyReady(true);
          setError(null); 
      }} />;
  }


  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <Header />
      <main className="container mx-auto p-4 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Controls Column */}
          <div className="flex flex-col gap-6 bg-gray-800/50 p-6 rounded-2xl border border-gray-700">
            <h2 className="text-2xl font-bold text-purple-400">1. Choose Your Tool</h2>
            <OptionSelector label="Editing Mode" options={MODE_OPTIONS} selected={mode} onChange={v => setMode(v as Mode)} />
            
            <h2 className="text-2xl font-bold text-purple-400 mt-4">2. Upload Your Images</h2>
            <ImageUploader mode={mode} images={images} setImages={setImages} />

            <h2 className="text-2xl font-bold text-purple-400 mt-4">3. Describe Your Vision</h2>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={mode === 'virtualTryOn' ? "e.g., 'A professional photoshoot for a new clothing line'" : "e.g., 'Make the handbag stand out with dramatic lighting'"}
              className="w-full h-24 p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
            />

            <h2 className="text-2xl font-bold text-purple-400 mt-4">4. Customize Output</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <OptionSelector label="Quality" options={QUALITY_OPTIONS} selected={quality} onChange={v => setQuality(v as ImageQuality)} />
              <OptionSelector label="Aspect Ratio" options={ASPECT_RATIO_OPTIONS} selected={aspectRatio} onChange={v => setAspectRatio(v as AspectRatio)} />
            </div>
             {mode === 'virtualTryOn' && (
              <div className="space-y-6">
                <OptionSelector label="Background" options={BACKGROUND_OPTIONS} selected={background} onChange={v => setBackground(v as Background)} />
                <OptionSelector label="Product Pose" options={HOLDING_POSE_OPTIONS} selected={holdingPose} onChange={v => setHoldingPose(v as HoldingPose)} />
              </div>
            )}
            
            <button
              onClick={handleGeneration}
              disabled={isLoading}
              className="w-full mt-6 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-bold py-4 px-4 rounded-lg text-lg transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-3"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </>
              ) : (
                '✨ Generate Image'
              )}
            </button>
          </div>

          {/* Output Column */}
          <div className="bg-gray-800/50 p-6 rounded-2xl border border-gray-700 flex items-center justify-center min-h-[50vh] lg:min-h-full">
            <GeneratedImage 
              isLoading={isLoading} 
              error={error} 
              outputImage={outputImage}
              setOutputImage={setOutputImage} 
              setIsKeyReady={setIsKeyReady}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;