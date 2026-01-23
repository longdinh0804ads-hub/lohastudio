
import React from 'react';
import { EditingTools } from './EditingTools';

interface GeneratedImageProps {
  isLoading: boolean;
  error: string | null;
  outputImage: string | null;
  setOutputImage: (image: string | null) => void;
  setIsKeyReady: (isReady: boolean) => void;
}

const loadingMessages = [
    "Warming up the AI artists...",
    "Mixing digital paints...",
    "Rendering pixels into a masterpiece...",
    "High-quality generation can take up to a minute. Great art needs patience!",
    "Finalizing the details...",
];

export const GeneratedImage: React.FC<GeneratedImageProps> = ({ isLoading, error, outputImage, setOutputImage, setIsKeyReady }) => {
  const [messageIndex, setMessageIndex] = React.useState(0);

  React.useEffect(() => {
    if (isLoading) {
      const interval = setInterval(() => {
        setMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isLoading]);

  if (isLoading) {
    return (
      <div className="text-center">
        <div className="animate-pulse">
            <div className="w-24 h-24 mx-auto bg-purple-500/20 rounded-full flex items-center justify-center">
                <svg className="w-12 h-12 text-purple-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            </div>
        </div>
        <h3 className="text-xl font-semibold mt-4 text-white">Creating Magic...</h3>
        <p className="text-gray-400 mt-2">{loadingMessages[messageIndex]}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-400 bg-red-900/50 p-6 rounded-lg">
        <h3 className="text-xl font-bold">An Error Occurred</h3>
        <p className="mt-2 text-red-300">{error}</p>
      </div>
    );
  }

  if (outputImage) {
    return (
      <EditingTools initialImage={outputImage} onImageUpdate={setOutputImage} setIsKeyReady={setIsKeyReady} />
    );
  }

  return (
    <div className="text-center text-gray-500">
      <div className="w-24 h-24 mx-auto bg-gray-700/50 rounded-full flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
      <h3 className="text-xl font-semibold mt-4">Your creation will appear here</h3>
      <p className="mt-1">Adjust the settings and click 'Generate' to start.</p>
    </div>
  );
};
