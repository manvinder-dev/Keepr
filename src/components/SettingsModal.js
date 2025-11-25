import React from 'react';
import { Settings, X } from 'lucide-react';

const SettingsModal = ({ setIsSettingsOpen, passwordData, setPasswordData, handleChangePassword }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-bounce-slight">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-brand-light/50">
          <h3 className="text-lg font-bold text-brand-dark flex items-center">
            <Settings size={20} className="mr-2 text-brand-teal" /> Settings
          </h3>
          <button 
            onClick={() => setIsSettingsOpen(false)} 
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={20} className="text-gray-400" />
          </button>
        </div>
        
        <div className="p-8">
          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-6">Security</h4>
          <form onSubmit={handleChangePassword} className="space-y-5">
            <div className="group">
              <label className="block text-sm font-medium text-brand-dark mb-1">Current Password</label>
              <input 
                type="password" 
                required
                className="w-full px-4 py-2.5 border border-brand-gray rounded-lg focus:ring-2 focus:ring-brand-teal/20 focus:border-brand-teal transition-all outline-none"
                value={passwordData.oldPassword}
                onChange={e => setPasswordData({...passwordData, oldPassword: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-brand-dark mb-1">New Password</label>
              <input 
                type="password" 
                required
                className="w-full px-4 py-2.5 border border-brand-gray rounded-lg focus:ring-2 focus:ring-brand-teal/20 focus:border-brand-teal transition-all outline-none"
                value={passwordData.newPassword}
                onChange={e => setPasswordData({...passwordData, newPassword: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-brand-dark mb-1">Confirm New Password</label>
              <input 
                type="password" 
                required
                className="w-full px-4 py-2.5 border border-brand-gray rounded-lg focus:ring-2 focus:ring-brand-teal/20 focus:border-brand-teal transition-all outline-none"
                value={passwordData.confirmPassword}
                onChange={e => setPasswordData({...passwordData, confirmPassword: e.target.value})}
              />
            </div>

            <div className="pt-4 flex justify-end">
              <button 
                type="submit" 
                className="px-6 py-2.5 bg-brand-teal text-white text-sm font-bold rounded-lg hover:bg-teal-600 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;

