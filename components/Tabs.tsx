import React from 'react';
import { Tool } from '../types';
import Icon from './Icon';

interface TabsProps {
  activeTool: Tool;
  setActiveTool: (tool: Tool) => void;
}

const Tabs: React.FC<TabsProps> = ({ activeTool, setActiveTool }) => {
  const tools = [
    { id: Tool.NAME_GENERATOR, label: 'Name Generator', icon: 'lightbulb' as const },
    { id: Tool.SLOGAN_GENERATOR, label: 'Slogan Generator', icon: 'tag' as const },
    { id: Tool.TRADEMARK_CHECK, label: 'Trademark Check', icon: 'shield-check' as const },
    { id: Tool.DOMAIN_REGISTER, label: 'Domain & Register', icon: 'link' as const },
    { id: Tool.REGISTRATION_GUIDE, label: 'Registration Guide', icon: 'clipboard-list' as const },
    { id: Tool.COMPETITOR_CHECK, label: 'Competitor Check', icon: 'users' as const },
    { id: Tool.VOICE_CHAT, label: 'AI Voice Chat', icon: 'audio' as const },
  ];

  return (
    <div className="bg-brand-accent/50 rounded-lg p-1 flex flex-wrap justify-center gap-1">
      {tools.map((tool) => (
        <button
          key={tool.id}
          onClick={() => setActiveTool(tool.id)}
          className={`flex-grow md:flex-grow-0 flex items-center justify-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-light focus:ring-brand-primary
            ${
              activeTool === tool.id
                ? 'bg-brand-card-bg text-brand-primary shadow'
                : 'text-brand-text-secondary hover:bg-brand-card-bg/60 hover:text-brand-dark'
            }
          `}
        >
          <Icon name={tool.icon} className="w-5 h-5" />
          <span>{tool.label}</span>
        </button>
      ))}
    </div>
  );
};

export default Tabs;