import React, { useState } from 'react';
import { Tool } from './types';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import NameGenerator from './components/NameGenerator';
import SloganGenerator from './components/SloganGenerator';
import TrademarkCheck from './components/TrademarkCheck';
import DomainCheck from './components/DomainCheck';
import CompetitorCheck from './components/CompetitorCheck';
import VoiceChat from './components/VoiceChat';
import RegistrationGuide from './components/RegistrationGuide';

const App: React.FC = () => {
  const [activeTool, setActiveTool] = useState<Tool>(Tool.NAME_GENERATOR);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [formMessage, setFormMessage] = useState('');


  const handleContactChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setContactForm({ ...contactForm, [e.target.name]: e.target.value });
  };

  const handleContactSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!contactForm.name || !contactForm.email || !contactForm.message) {
          setFormMessage('Please fill out all fields.');
          return;
      }
      console.log('Contact form submitted:', contactForm);
      setFormMessage('Thank you! Your message has been sent.');
      setContactForm({ name: '', email: '', message: '' });
      setTimeout(() => setFormMessage(''), 3000);
  };

  const renderTool = () => {
    switch (activeTool) {
      case Tool.NAME_GENERATOR:
        return <NameGenerator />;
      case Tool.SLOGAN_GENERATOR:
        return <SloganGenerator />;
      case Tool.TRADEMARK_CHECK:
        return <TrademarkCheck />;
      case Tool.DOMAIN_REGISTER:
        return <DomainCheck />;
      case Tool.REGISTRATION_GUIDE:
        return <RegistrationGuide />;
      case Tool.COMPETITOR_CHECK:
        return <CompetitorCheck />;
      case Tool.VOICE_CHAT:
        return <VoiceChat />;
      default:
        return <NameGenerator />;
    }
  };

  return (
    <div className="min-h-screen bg-brand-light font-sans flex flex-col">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeTool={activeTool}
        setActiveTool={setActiveTool}
      />
      <Header onMenuClick={() => setSidebarOpen(true)} />
      <main className="flex-grow max-w-4xl mx-auto p-4 md:p-6 w-full">
        <p className="text-center text-brand-text-secondary mb-6 md:mb-8">
          Your AI-powered assistant for building a memorable brand.
        </p>
        <div className="mt-4">
          {renderTool()}
        </div>
      </main>
      <footer className="bg-brand-dark text-brand-light mt-12 py-8 px-4 md:px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
                <h3 className="text-lg font-semibold text-white mb-3">About nexstartz</h3>
                <p className="text-sm text-gray-400">
                    nexstartz is an AI-based company dedicated to solving internet-based problems for users worldwide. Our goal is to create innovative and accessible tools for everyone.
                </p>
            </div>
            <div>
                <h3 className="text-lg font-semibold text-white mb-3">Terms & Conditions</h3>
                <ul className="text-sm text-gray-400 space-y-2">
                    <li><strong className="text-gray-200">Project:</strong> nexstartz brand ai</li>
                    <li><strong className="text-gray-200">Cost:</strong> This tool is, and always will be, free to use.</li>
                    <li><strong className="text-gray-200">Privacy:</strong> We respect your privacy. Your data will not be shared with any third-party companies.</li>
                    <li><strong className="text-gray-200">Support:</strong> For any issues, please report them to <a href="mailto:nexstartz6@gmail.com" className="text-brand-secondary hover:underline">nexstartz6@gmail.com</a>.</li>
                </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">Get in Touch</h3>
              <form onSubmit={handleContactSubmit} className="space-y-3">
                  <input
                      type="text"
                      name="name"
                      value={contactForm.name}
                      onChange={handleContactChange}
                      placeholder="Your Name"
                      className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-2 focus:ring-brand-secondary focus:outline-none transition-colors"
                  />
                  <input
                      type="email"
                      name="email"
                      value={contactForm.email}
                      onChange={handleContactChange}
                      placeholder="Your Email"
                      className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-2 focus:ring-brand-secondary focus:outline-none transition-colors"
                  />
                  <textarea
                      name="message"
                      value={contactForm.message}
                      onChange={handleContactChange}
                      placeholder="Your Message"
                      rows={3}
                      className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-2 focus:ring-brand-secondary focus:outline-none transition-colors"
                  ></textarea>
                  <button
                      type="submit"
                      className="w-full bg-brand-secondary text-brand-dark font-bold py-2 px-4 rounded-md hover:bg-amber-400 transition-colors duration-300"
                  >
                      Send Message
                  </button>
                  {formMessage && <p className="text-sm text-center text-gray-300 mt-2">{formMessage}</p>}
              </form>
            </div>
        </div>
        <div className="max-w-4xl mx-auto mt-8 pt-6 border-t border-gray-700 text-center">
            <p className="text-sm text-gray-500">&copy; {new Date().getFullYear()} nexstartz. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;