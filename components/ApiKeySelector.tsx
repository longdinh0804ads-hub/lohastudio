
import React from 'react';

interface ApiKeySelectorProps {
  onSelectKey: () => void;
}

export const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onSelectKey }) => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900">
      <div className="max-w-md w-full bg-gray-800 p-8 rounded-2xl shadow-2xl text-center border border-gray-700">
        <h1 className="text-2xl font-bold text-white mb-2">Welcome to Loha Studio Pro</h1>
        <p className="text-gray-400 mb-6">To use this high-quality image generation tool, you need to select a paid Google Cloud project with the Gemini API enabled.</p>
        <button
          onClick={onSelectKey}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-lg text-md transition-colors duration-300"
        >
          Select API Key
        </button>
        <p className="text-xs text-gray-500 mt-4">
          This app requires a paid API key for `gemini-3-pro-image-preview`.
          <a
            href="https://ai.google.dev/gemini-api/docs/billing"
            target="_blank"
            rel="noopener noreferrer"
            className="text-purple-400 hover:underline ml-1"
          >
            Learn more about billing.
          </a>
        </p>
      </div>
    </div>
  );
};
    