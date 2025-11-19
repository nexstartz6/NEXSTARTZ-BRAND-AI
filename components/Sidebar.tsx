import React from 'react';
import { Tool } from '../types';
import Icon from './Icon';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeTool: Tool;
  setActiveTool: (tool: Tool) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, activeTool, setActiveTool }) => {
  const tools = [
    { id: Tool.NAME_GENERATOR, label: 'Name Generator', icon: 'lightbulb' as const },
    { id: Tool.SLOGAN_GENERATOR, label: 'Slogan Generator', icon: 'tag' as const },
    { id: Tool.TRADEMARK_CHECK, label: 'Trademark Check', icon: 'shield-check' as const },
    { id: Tool.DOMAIN_REGISTER, label: 'Domain Check', icon: 'link' as const },
    { id: Tool.REGISTRATION_GUIDE, label: 'Registration Guide', icon: 'clipboard-list' as const },
    { id: Tool.COMPETITOR_CHECK, label: 'Competitor Check', icon: 'users' as const },
    { id: Tool.VOICE_CHAT, label: 'AI Voice Chat', icon: 'audio' as const },
  ];

  const handleToolClick = (toolId: Tool) => {
    setActiveTool(toolId);
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/60 z-40 transition-opacity duration-300 ease-in-out ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      ></div>

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-0 left-0 h-full w-72 bg-brand-dark text-brand-light p-6 z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sidebar-title"
      >
        <div className="flex items-center justify-between mb-8">
            <h2 id="sidebar-title" className="text-xl font-bold text-white">Tools Menu</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white p-1 rounded-full">
                <span className="sr-only">Close menu</span>
                <Icon name="x-mark" className="w-6 h-6" />
            </button>
        </div>
        <nav>
          <ul className="space-y-2">
            {tools.map((tool) => (
              <li key={tool.id}>
                <button
                  onClick={() => handleToolClick(tool.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-base rounded-md transition-colors duration-200 text-left ${
                    activeTool === tool.id
                      ? 'bg-brand-primary text-white font-semibold'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  <Icon name={tool.icon} className="w-5 h-5" />
                  <span>{tool.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;