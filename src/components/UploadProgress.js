import React from 'react';
import { ArrowUp } from 'lucide-react';

const UploadProgress = ({ uploadProgress }) => {
  return (
    <div className="mb-6 bg-white p-4 rounded-xl border border-brand-gray shadow-lg animate-fade-in-up">
      <div className="flex justify-between mb-2">
        <span className="text-sm font-bold text-brand-dark flex items-center">
          <ArrowUp size={16} className="mr-2 text-brand-teal animate-bounce" />
          Uploading {uploadProgress.fileName}
        </span>
        <span className="text-sm font-medium text-brand-teal">{uploadProgress.progress}%</span>
      </div>
      <div className="w-full bg-brand-light rounded-full h-2 overflow-hidden">
        <div 
          className="bg-gradient-to-r from-brand-teal to-brand-sand h-2 rounded-full transition-all duration-300" 
          style={{ width: `${uploadProgress.progress}%` }}
        ></div>
      </div>
    </div>
  );
};

export default UploadProgress;

