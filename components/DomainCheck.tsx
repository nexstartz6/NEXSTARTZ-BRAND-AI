import React, { useState, useCallback } from 'react';
import { checkDomainRegistration } from '../services/geminiService';
import { DomainInfo } from '../types';
import Spinner from './Spinner';
import Icon from './Icon';

const DomainCheck: React.FC = () => {
  const [brandName, setBrandName] = useState('');
  const [domains, setDomains] = useState<DomainInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCheck = useCallback(async () => {
    if (!brandName.trim()) {
      setError('Please provide a brand name to check.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setDomains([]);
    try {
      const result = await checkDomainRegistration(brandName);
      setDomains(result);
    } catch (e) {
      setError('Failed to check domains. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [brandName]);

  const getStatusInfo = (status: DomainInfo['status']) => {
    switch (status) {
      case 'LIKELY_AVAILABLE':
        return { icon: <Icon name="check" className="w-5 h-5 text-green-500" />, text: 'Likely Available', color: 'text-green-600' };
      case 'LIKELY_TAKEN':
        return { icon: <Icon name="x" className="w-5 h-5 text-red-500" />, text: 'Likely Taken', color: 'text-red-600' };
      default:
        return { icon: <Icon name="question" className="w-5 h-5 text-amber-500" />, text: 'Unknown', color: 'text-amber-600' };
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-brand-card-bg p-6 rounded-lg shadow-sm border border-brand-accent">
        <h2 className="text-xl font-semibold text-brand-dark mb-4 flex items-center">
          <Icon name="link" className="w-6 h-6 mr-2 text-brand-primary" />
          Domain & Register Check
        </h2>
        <div className="space-y-4">
          <input
            type="text"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="Enter brand name for domain check"
            className="w-full p-3 bg-brand-light border border-brand-accent rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
          />
          <button
            onClick={handleCheck}
            disabled={isLoading}
            className="w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-md hover:bg-brand-secondary transition-colors duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? <Spinner /> : 'Check Availability'}
          </button>
        </div>
        {error && <p className="text-red-500 mt-4">{error}</p>}
      </div>

      {domains.length > 0 && (
        <div className="bg-brand-card-bg p-6 rounded-lg shadow-sm border border-brand-accent">
            <h3 className="text-lg font-semibold mb-4 text-brand-dark">Domain Results:</h3>
            <div className="space-y-4">
                {domains.map((item, index) => {
                    const statusInfo = getStatusInfo(item.status);
                    return (
                        <div key={index} className="bg-brand-light p-4 rounded-md border border-brand-accent">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                                <p className="font-bold text-brand-dark text-lg">{item.domain}</p>
                                <div className={`flex items-center space-x-2 font-semibold ${statusInfo.color}`}>
                                    {statusInfo.icon}
                                    <span>{statusInfo.text}</span>
                                </div>
                            </div>
                            <p className="text-sm text-brand-text-secondary mt-1">{item.reason}</p>
                            {item.status === 'LIKELY_AVAILABLE' && item.registrars && item.registrars.length > 0 && (
                                <div className="mt-3 pt-3 border-t border-brand-accent">
                                    <p className="text-sm font-semibold text-brand-dark mb-2">Register now:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {item.registrars.map((reg, i) => (
                                            <a 
                                                key={i} 
                                                href={reg.link} 
                                                target="_blank" 
                                                rel="noopener noreferrer" 
                                                className="px-3 py-1 text-xs font-semibold text-brand-primary bg-brand-primary/10 rounded-full hover:bg-brand-primary/20 transition-colors"
                                            >
                                                {reg.name}
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
      )}
    </div>
  );
};

export default DomainCheck;