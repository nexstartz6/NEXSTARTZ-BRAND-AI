import React, { useState, useCallback } from 'react';
import { checkCompetitors } from '../services/geminiService';
import { Competitor, Source } from '../types';
import Spinner from './Spinner';
import Icon from './Icon';
import Sources from './Sources';

const CompetitorCheck: React.FC = () => {
  const [description, setDescription] = useState('');
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isThinkingMode, setIsThinkingMode] = useState(false);

  const handleCheck = useCallback(async () => {
    if (!description.trim()) {
      setError('Please provide a business description.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setCompetitors([]);
    setSources([]);
    try {
      const { competitors: result, sources: foundSources } = await checkCompetitors(description, isThinkingMode);
      setCompetitors(result);
      setSources(foundSources);
    } catch (e) {
      setError('Failed to analyze competitors. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [description, isThinkingMode]);

  return (
    <div className="space-y-6">
      <div className="bg-brand-card-bg p-6 rounded-lg shadow-sm border border-brand-accent">
        <h2 className="text-xl font-semibold text-brand-dark mb-4 flex items-center">
          <Icon name="users" className="w-6 h-6 mr-2 text-brand-primary" />
          Competitor Analysis
        </h2>
        <div className="space-y-4">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your business to find competitors..."
            className="w-full p-3 bg-brand-light border border-brand-accent rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
            rows={4}
          />
          <div className="flex items-center justify-between bg-brand-light p-3 rounded-md border border-brand-accent">
             <div className="flex items-center space-x-2">
                <Icon name="brain" className="w-5 h-5 text-brand-primary" />
                <label htmlFor="thinking-mode" className="text-sm font-medium text-brand-dark">Deep Analysis Mode</label>
             </div>
             <label htmlFor="thinking-mode" className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" id="thinking-mode" className="sr-only peer" checked={isThinkingMode} onChange={() => setIsThinkingMode(!isThinkingMode)} />
                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-brand-secondary peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-primary"></div>
            </label>
          </div>
          <p className="text-xs text-brand-text-secondary px-1 -mt-2">Uses a more advanced model for deeper insights. May be slower.</p>
          <button
            onClick={handleCheck}
            disabled={isLoading}
            className="w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-md hover:bg-brand-secondary transition-colors duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? <Spinner /> : 'Analyze Competitors'}
          </button>
        </div>
        {error && <p className="text-red-500 mt-4">{error}</p>}
      </div>

      {(competitors.length > 0 || sources.length > 0) && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-brand-dark px-2">Analysis Results:</h3>
          {competitors.map((competitor, index) => (
            <div key={index} className="bg-brand-card-bg p-6 rounded-lg shadow-sm border border-brand-accent">
              <h4 className="text-lg font-bold text-brand-primary">{competitor.name}</h4>
              <p className="text-sm text-brand-text-secondary mt-1 mb-4 italic">{competitor.summary}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h5 className="font-semibold text-green-700 mb-2">Strengths</h5>
                  <ul className="list-disc list-inside space-y-1 text-sm text-brand-text-secondary">
                    {competitor.strengths.map((strength, i) => <li key={i}>{strength}</li>)}
                  </ul>
                </div>
                <div>
                  <h5 className="font-semibold text-red-700 mb-2">Weaknesses</h5>
                  <ul className="list-disc list-inside space-y-1 text-sm text-brand-text-secondary">
                    {competitor.weaknesses.map((weakness, i) => <li key={i}>{weakness}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          ))}
          <div className="bg-brand-card-bg p-6 rounded-lg shadow-sm border border-brand-accent">
            <Sources sources={sources} />
          </div>
        </div>
      )}
    </div>
  );
};

export default CompetitorCheck;