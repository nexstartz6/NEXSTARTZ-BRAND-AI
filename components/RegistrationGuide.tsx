import React, { useState, useCallback } from 'react';
import { generateRegistrationGuide } from '../services/geminiService';
import { RegistrationGuide as Guide, RegistrationStep } from '../types';
import Spinner from './Spinner';
import Icon from './Icon';

const GuideSection: React.FC<{
  title: string;
  icon: 'building-office' | 'shield-check' | 'globe';
  steps: RegistrationStep[];
}> = ({ title, icon, steps }) => (
  <div className="bg-brand-light p-5 rounded-lg border border-brand-accent">
    <h4 className="text-lg font-semibold text-brand-dark mb-4 flex items-center">
      <Icon name={icon} className="w-6 h-6 mr-2 text-brand-primary" />
      {title}
    </h4>
    <ol className="space-y-4">
      {steps.map((step, index) => (
        <li key={index} className="flex items-start">
          <span className="flex-shrink-0 bg-brand-primary text-white font-bold rounded-full h-6 w-6 text-sm flex items-center justify-center mr-3">
            {index + 1}
          </span>
          <div>
            <p className="font-semibold text-brand-dark">{step.step}</p>
            <p className="text-sm text-brand-text-secondary">{step.details}</p>
          </div>
        </li>
      ))}
    </ol>
  </div>
);

const RegistrationGuide: React.FC = () => {
  const [brandName, setBrandName] = useState('');
  const [description, setDescription] = useState('');
  const [guide, setGuide] = useState<Guide | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!brandName.trim() || !description.trim()) {
      setError('Please provide both a brand name and a description.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGuide(null);
    try {
      const result = await generateRegistrationGuide(brandName, description);
      setGuide(result);
    } catch (e) {
      setError('Failed to generate the guide. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [brandName, description]);

  return (
    <div className="space-y-6">
      <div className="bg-brand-card-bg p-6 rounded-lg shadow-sm border border-brand-accent">
        <h2 className="text-xl font-semibold text-brand-dark mb-4 flex items-center">
          <Icon name="clipboard-list" className="w-6 h-6 mr-2 text-brand-primary" />
          Registration & Trademark Guide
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
            placeholder="Describe your business or product..."
            className="w-full p-3 bg-brand-light border border-brand-accent rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
            rows={3}
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-md hover:bg-brand-secondary transition-colors duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? <Spinner /> : 'Generate Guide'}
          </button>
        </div>
        {error && <p className="text-red-500 mt-4">{error}</p>}
      </div>

      {guide && (
        <div className="bg-brand-card-bg p-6 rounded-lg shadow-sm border border-brand-accent">
          <h3 className="text-lg font-semibold mb-2 text-brand-dark">
            Your Step-by-Step Registration Plan
          </h3>
          <p className="bg-amber-100 text-amber-800 p-3 rounded-md text-sm mb-6 border border-amber-200">
            DISCLAIMER: This is an AI-generated informational guide and is not a substitute for professional legal or financial advice. Consult qualified professionals for your specific situation.
          </p>
          <div className="space-y-5">
            <GuideSection
              title="Business Registration"
              icon="building-office"
              steps={guide.businessRegistration}
            />
            <GuideSection
              title="Trademark Application"
              icon="shield-check"
              steps={guide.trademarkApplication}
            />
            <GuideSection
              title="Online Presence"
              icon="globe"
              steps={guide.onlinePresence}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default RegistrationGuide;
