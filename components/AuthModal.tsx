
import React, { useState } from 'react';
import { useTranslation } from '../contexts/LanguageContext';
import { CloseIcon, UserIcon, LogOutIcon } from './icons';

interface AuthModalProps {
  onClose: () => void;
  onLogin: (name: string, email: string) => void;
  onLogout: () => void;
  user: { name: string; email: string } | null;
}

const AuthModal: React.FC<AuthModalProps> = ({ onClose, onLogin, onLogout, user }) => {
  const { t } = useTranslation();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    if (!isLoginMode && !name) return;

    // Simulate login/signup
    const userName = isLoginMode ? (email.split('@')[0]) : name;
    onLogin(userName, email);
    onClose();
  };

  // If user is already logged in, show profile/logout view
  if (user) {
      return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-sm relative" onClick={(e) => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                    <CloseIcon className="w-6 h-6" />
                </button>
                
                <div className="flex flex-col items-center pt-4 pb-6">
                    <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mb-4 text-indigo-600">
                        <UserIcon className="w-10 h-10" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-800">{t('welcome')}, {user.name}!</h2>
                    <p className="text-sm text-gray-500 mt-1">{t('logged_in_as')} {user.email}</p>
                    
                    <button 
                        onClick={() => { onLogout(); onClose(); }}
                        className="mt-8 w-full py-3 bg-red-50 text-red-600 font-bold rounded-xl hover:bg-red-100 transition-colors flex items-center justify-center"
                    >
                        <LogOutIcon className="w-5 h-5 mr-2" />
                        {t('logout')}
                    </button>
                </div>
            </div>
        </div>
      );
  }

  // Otherwise show Login/Signup Form
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-sm relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <CloseIcon className="w-6 h-6" />
        </button>
        
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{isLoginMode ? t('login') : t('signup')}</h2>
        <p className="text-sm text-gray-500 mb-6">{t('login_desc')}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLoginMode && (
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">{t('name')}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required={!isLoginMode}
              />
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">{t('email')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">{t('password')}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-500 text-white font-bold py-3 px-4 rounded-full hover:bg-indigo-600 transition-colors shadow-md mt-2"
          >
            {isLoginMode ? t('login') : t('signup')}
          </button>
        </form>

        <div className="mt-6 text-center text-sm">
            <span className="text-gray-500">{isLoginMode ? t('no_account') : t('have_account')}</span>
            <button 
                onClick={() => setIsLoginMode(!isLoginMode)}
                className="ml-2 text-indigo-600 font-bold hover:underline"
            >
                {isLoginMode ? t('signup') : t('login')}
            </button>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
