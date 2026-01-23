
import React, { useState } from 'react';

interface ApiKeySelectorProps {
  onKeySelected: () => void;
}

export const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onKeySelected }) => {
  const [isOpening, setIsOpening] = useState(false);

  const handleSelectKey = async () => {
    setIsOpening(true);
    try {
      await window.aistudio.openSelectKey();
      // Assume success and notify parent to avoid race conditions with hasSelectedApiKey.
      onKeySelected(); 
    } catch (e) {
      console.error("Error opening API key selection dialog:", e);
    } finally {
      setIsOpening(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="text-center bg-gray-800/50 p-8 rounded-2xl border border-gray-700 max-w-lg mx-auto shadow-2xl">
        <h2 className="text-2xl font-bold text-purple-400 mb-4">API Key Required</h2>
        <p className="text-gray-300 mb-6">
          To use the advanced features of Loha Studio Pro, you need to select an API key from a paid Google Cloud project. This ensures high-quality results and avoids server timeouts.
        </p>
        <p className="text-sm text-gray-400 mb-6">
          For more information on billing, please visit the{' '}
          <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline font-semibold">
            official documentation
          </a>.
        </p>
        <button
          onClick={handleSelectKey}
          disabled={isOpening}
          className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg text-lg transition-colors"
        >
          {isOpening ? 'Opening Dialog...' : 'Select Your API Key'}
        </button>
      </div>
    </div>
  );
};
