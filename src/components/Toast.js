import React from 'react';
import { AlertCircle, CheckCircle, X } from 'lucide-react';

const Toast = ({ message, type, onClose }) => (
  <div className={`fixed bottom-5 right-5 z-50 flex items-center p-4 rounded-lg shadow-lg animate-slide-in-right ${
    type === 'error' ? 'bg-white border-l-4 border-brand-red text-gray-800' : 'bg-brand-dark border-l-4 border-brand-sand text-white'
  }`}>
    {type === 'error' ? <AlertCircle size={20} className="text-brand-red mr-3" /> : <CheckCircle size={20} className="text-brand-sand mr-3" />}
    <p className="font-medium text-sm">{message}</p>
    <button onClick={onClose} className="ml-4 hover:opacity-70"><X size={16} /></button>
  </div>
);

export default Toast;

