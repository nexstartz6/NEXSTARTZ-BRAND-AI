import React, { useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import Icon from './Icon';

const AuthModal: React.FC<{onClose: () => void}> = ({ onClose }) => {
    const { login } = useAuth();
    const [isLoginView, setIsLoginView] = useState(true);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setError('');

        if (!email.trim() || !password.trim()) {
            setError('Email and password are required.');
            return;
        }

        if (!/\S+@\S+\.\S+/.test(email)) {
            setError('Please enter a valid email address.');
            return;
        }
        
        if (password.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        if (isLoginView) {
            // Mock login: In a real app, you'd verify password against a server.
            // Here we check if a user with this email exists in localStorage.
            const storedUserRaw = localStorage.getItem('user');
            if (storedUserRaw) {
                try {
                    const storedUser = JSON.parse(storedUserRaw);
                    if (storedUser.email === email) {
                        // We call login to set the user in the context's state.
                        login(storedUser.name, storedUser.email);
                        onClose();
                        return;
                    }
                } catch(e) {
                     console.error("Failed to parse stored user", e);
                }
            }
            setError('Invalid credentials or user not found. Please sign up.');
        } else { // Sign Up view
            if (!name.trim()) {
                setError('Name is required for sign up.');
                return;
            }
            // The existing login function acts as our sign up method
            login(name, email);
            onClose();
        }
    };

    const toggleView = () => {
        setIsLoginView(!isLoginView);
        setError('');
        setName('');
        setEmail('');
        setPassword('');
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-brand-card-bg rounded-lg shadow-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-brand-dark">{isLoginView ? 'Login' : 'Create Account'}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLoginView && (
                        <div>
                            <label className="block text-sm font-medium text-brand-text-secondary mb-1">Name</label>
                            <input 
                                type="text" 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full p-3 bg-brand-light border border-brand-accent rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
                                placeholder="Your Name"
                            />
                        </div>
                    )}
                     <div>
                        <label className="block text-sm font-medium text-brand-text-secondary mb-1">Gmail</label>
                        <input 
                            type="email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-3 bg-brand-light border border-brand-accent rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
                            placeholder="your.email@gmail.com"
                        />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-brand-text-secondary mb-1">Password</label>
                        <input 
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)} 
                            className="w-full p-3 bg-brand-light border border-brand-accent rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
                            placeholder="••••••••"
                        />
                    </div>
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <button type="submit" className="w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-md hover:bg-brand-secondary transition-colors duration-300">
                        {isLoginView ? 'Login' : 'Sign Up'}
                    </button>
                    <p className="text-sm text-center text-brand-text-secondary">
                        {isLoginView ? "Don't have an account? " : "Already have an account? "}
                        <button type="button" onClick={toggleView} className="font-semibold text-brand-primary hover:underline focus:outline-none">
                            {isLoginView ? 'Sign Up' : 'Login'}
                        </button>
                    </p>
                </form>
            </div>
        </div>
    );
};

interface HeaderProps {
    onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const { isLoggedIn, user, logout } = useAuth();

  return (
    <>
      <header className="sticky top-0 z-30 bg-brand-light/80 backdrop-blur-md shadow-sm py-4 px-4 md:px-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-3">
                <button
                    onClick={onMenuClick}
                    className="p-2 rounded-md text-brand-dark hover:bg-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    aria-label="Open menu"
                >
                    <Icon name="menu" className="w-6 h-6" />
                </button>
                <h1 className="text-2xl md:text-3xl font-bold text-brand-dark tracking-tight">
                nexstartz brand ai
                </h1>
            </div>
            <div className="flex items-center space-x-4">
                {isLoggedIn && user ? (
                <>
                    <span className="text-sm text-brand-text-secondary hidden md:block">Welcome, {user.name}!</span>
                    <button 
                    onClick={logout}
                    className="px-4 py-2 text-sm font-semibold text-brand-primary bg-transparent border border-brand-primary rounded-md hover:bg-brand-primary hover:text-white transition-colors duration-200"
                    >
                    Logout
                    </button>
                </>
                ) : (
                <button 
                    onClick={() => setAuthModalOpen(true)}
                    className="px-4 py-2 text-sm font-semibold text-brand-primary bg-transparent border border-brand-primary rounded-md hover:bg-brand-primary hover:text-white transition-colors duration-200"
                >
                    Login
                </button>
                )}
            </div>
        </div>
      </header>
      {isAuthModalOpen && <AuthModal onClose={() => setAuthModalOpen(false)} />}
    </>
  );
};

export default Header;