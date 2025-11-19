import React from 'react';
import { Source } from '../types';
import Icon from './Icon';

interface SourcesProps {
  sources: Source[];
}

const Sources: React.FC<SourcesProps> = ({ sources }) => {
  if (sources.length === 0) {
    return null;
  }

  return (
    <div className="mt-6 pt-4 border-t border-brand-accent">
      <h4 className="text-md font-semibold text-brand-dark mb-3 flex items-center">
        <Icon name="google" className="w-5 h-5 mr-2 text-blue-600" />
        Sources from Google Search
      </h4>
      <ul className="space-y-2">
        {sources.map((source, index) => (
          <li key={index} className="text-sm">
            <a
              href={source.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-primary hover:text-brand-secondary hover:underline underline-offset-2 transition-colors"
            >
              {source.title || source.uri}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Sources;