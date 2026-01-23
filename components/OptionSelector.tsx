
import React from 'react';
import type { Option } from '../types';

interface OptionSelectorProps {
  label: string;
  options: Option[];
  selected: string;
  onChange: (value: string) => void;
}

export const OptionSelector: React.FC<OptionSelectorProps> = ({ label, options, selected, onChange }) => {
  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors duration-200 ${
              selected === option.value
                ? 'bg-purple-600 text-white shadow-lg'
                : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
};
    