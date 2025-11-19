import React, { useState, useCallback } from 'react';
import { generateBrandNames } from '../services/geminiService';
import { BrandName } from '../types';
import Spinner from './Spinner';
import Icon from './Icon';

const NameGenerator: React.FC = () => {
  const [description, setDescription] = useState('');
  const [keywords, setKeywords] = useState('');
  const [names, setNames] = useState<BrandName[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!description.trim()) {
      setError('Please provide a business description.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setNames([]);
    try {
      const result = await generateBrandNames(description, keywords);
      setNames(result);
    } catch (e) {
      setError('Failed to generate names. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [description, keywords]);

  return (
    <div className="space-y-6">
      <div className="bg-brand-card-bg p-6 rounded-lg shadow-sm border border-brand-accent">
        <h2 className="text-xl font-semibold text-brand-dark mb-4 flex items-center">
            <Icon name="lightbulb" className="w-6 h-6 mr-2 text-brand-primary" />
            Brand Name Generator
        </h2>
        <div className="space-y-4">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your business or product..."
            className="w-full p-3 bg-brand-light border border-brand-accent rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
            rows={3}
          />
          <input
            type="text"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="Enter keywords (e.g., tech, sustainable, coffee)"
            className="w-full p-3 bg-brand-light border border-brand-accent rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-md hover:bg-brand-secondary transition-colors duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? <Spinner /> : 'Generate Names'}
          </button>
        </div>
        {error && <p className="text-red-500 mt-4">{error}</p>}
      </div>

      {names.length > 0 && (
        <div className="bg-brand-card-bg p-6 rounded-lg shadow-sm border border-brand-accent">
            <h3 className="text-lg font-semibold mb-4 text-brand-dark">Generated Names:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {names.map((item, index) => (
                    <div key={index} className="bg-brand-light p-4 rounded-md border border-brand-accent">
                        <h4 className="font-bold text-brand-primary">{item.name}</h4>
                        <p className="text-sm text-brand-text-secondary">{item.description}</p>
                    </div>
                ))}
            </div>
        </div>
      )}
    </div>
  );
};

export default NameGenerator;