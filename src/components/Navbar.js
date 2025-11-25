import React from 'react';
import { LogOut, Settings, ChevronDown } from 'lucide-react';

const Navbar = ({ 
  logoHomeImage, 
  userFirstName, 
  user, 
  isUserMenuOpen, 
  setIsUserMenuOpen, 
  setIsSettingsOpen, 
  signOut, 
  onHomeClick 
}) => {
  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-brand-gray sticky top-0 z-40 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center cursor-pointer" onClick={onHomeClick}>
            <img src={logoHomeImage} alt="Keepr" className="h-8 w-auto mr-3 hover:scale-105 transition-transform" />
            <span className="text-xl font-bold text-brand-teal tracking-tight">Keepr</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="relative group">
              <button 
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center space-x-2 text-sm font-medium text-brand-dark hover:text-brand-teal transition-colors px-3 py-2 rounded-full hover:bg-brand-light"
              >
                <div className="w-8 h-8 rounded-full bg-brand-teal text-white flex items-center justify-center font-bold">
                  {userFirstName ? userFirstName[0].toUpperCase() : 'U'}
                </div>
                <span className="hidden sm:block">{userFirstName || 'User'}</span>
                <ChevronDown size={14} className={`transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-brand-gray py-2 animate-fade-in-up">
                  <div className="px-4 py-3 border-b border-gray-100">
                     <p className="text-sm font-medium text-brand-dark">Signed in as</p>
                     <p className="text-xs text-gray-500 truncate">{user?.signInDetails?.loginId || 'user'}</p>
                  </div>
                  <button 
                    onClick={() => { setIsSettingsOpen(true); setIsUserMenuOpen(false); }} 
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-brand-light hover:text-brand-teal"
                  >
                    <Settings size={16} className="mr-3" /> Settings
                  </button>
                  <button 
                    onClick={signOut} 
                    className="flex items-center w-full px-4 py-2 text-sm text-brand-red hover:bg-red-50"
                  >
                    <LogOut size={16} className="mr-3" /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

