import React, { useState, useCallback } from 'react';
import { generateSlogans } from '../services/geminiService';
import Spinner from './Spinner';
import Icon from './Icon';

const SloganGenerator: React.FC = () => {
  const [brandName, setBrandName] = useState('');
  const [description, setDescription] = useState('');
  const [slogans, setSlogans] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!brandName.trim() || !description.trim()) {
      setError('Please provide both a brand name and a description.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setSlogans([]);
    try {
      const result = await generateSlogans(brandName, description);
      setSlogans(result);
    } catch (e) {
      setError('Failed to generate slogans. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [brandName, description]);

  return (
    <div className="space-y-6">
      <div className="bg-brand-card-bg p-6 rounded-lg shadow-sm border border-brand-accent">
        <h2 className="text-xl font-semibold text-brand-dark mb-4 flex items-center">
          <Icon name="tag" className="w-6 h-6 mr-2 text-brand-primary" />
          Slogan Generator
        </h2>
        <div className="space-y-4">
          <input
            type="text"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="Enter your brand name"
            className="w-full p-3 bg-brand-light border border-brand-accent rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your brand..."
            className="w-full p-3 bg-brand-light border border-brand-accent rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
            rows={3}
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-md hover:bg-brand-secondary transition-colors duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? <Spinner /> : 'Generate Slogans'}
          </button>
        </div>
        {error && <p className="text-red-500 mt-4">{error}</p>}
      </div>

      {slogans.length > 0 && (
        <div className="bg-brand-card-bg p-6 rounded-lg shadow-sm border border-brand-accent">
            <h3 className="text-lg font-semibold mb-4 text-brand-dark">Generated Slogans:</h3>
            <ul className="space-y-3">
                {slogans.map((slogan, index) => (
                    <li key={index} className="bg-brand-light p-3 rounded-md border border-brand-accent text-brand-text-secondary italic">
                        "{slogan}"
                    </li>
                ))}
            </ul>
        </div>
      )}
    </div>
  );
};

export default SloganGenerator;