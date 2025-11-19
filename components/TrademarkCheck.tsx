import React, { useState, useCallback } from 'react';
import { checkTrademark } from '../services/geminiService';
import { Source } from '../types';
import Spinner from './Spinner';
import Icon from './Icon';
import Sources from './Sources';

const TrademarkCheck: React.FC = () => {
  const [brandName, setBrandName] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCheck = useCallback(async () => {
    if (!brandName.trim()) {
      setError('Please provide a brand name to check.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);
    setSources([]);
    try {
      const { text, sources } = await checkTrademark(brandName);
      setResult(text);
      setSources(sources);
    } catch (e) {
      setError('Failed to perform trademark check. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [brandName]);

  const renderResult = (text: string) => {
    return text.split('\n').map((line, index) => {
        if (line.startsWith('DISCLAIMER:')) {
            return <p key={index} className="bg-amber-100 text-amber-800 p-3 rounded-md text-sm mb-4 border border-amber-200">{line}</p>
        }
        return <p key={index} className="mb-2">{line}</p>
    })
  }

  return (
    <div className="space-y-6">
      <div className="bg-brand-card-bg p-6 rounded-lg shadow-sm border border-brand-accent">
        <h2 className="text-xl font-semibold text-brand-dark mb-4 flex items-center">
            <Icon name="shield-check" className="w-6 h-6 mr-2 text-brand-primary" />
            Trademark Check (Preliminary)
        </h2>
        <div className="space-y-4">
          <input
            type="text"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="Enter brand name to check"
            className="w-full p-3 bg-brand-light border border-brand-accent rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
          />
          <button
            onClick={handleCheck}
            disabled={isLoading}
            className="w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-md hover:bg-brand-secondary transition-colors duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? <Spinner /> : 'Check Trademark'}
          </button>
        </div>
        {error && <p className="text-red-500 mt-4">{error}</p>}
      </div>

      {result && (
        <div className="bg-brand-card-bg p-6 rounded-lg shadow-sm border border-brand-accent">
            <h3 className="text-lg font-semibold mb-4 text-brand-dark">Analysis Report:</h3>
            <div className="text-brand-text-secondary whitespace-pre-wrap font-sans text-sm">
                {renderResult(result)}
            </div>
            <Sources sources={sources} />
        </div>
      )}
    </div>
  );
};

export default TrademarkCheck;