import React from 'react';
import { Cloud } from 'lucide-react';

const EmptyState = ({ processUpload }) => {
  return (
    <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-300 animate-fade-in-up">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-light mb-4 text-brand-teal">
        <Cloud size={32} />
      </div>
      <h3 className="text-lg font-medium text-brand-dark">No files found</h3>
      <p className="text-gray-500 max-w-sm mx-auto mt-2 mb-6">Upload files by dragging them here or clicking the upload button.</p>
      <button 
        onClick={() => document.querySelector('input[type="file"]').click()} 
        className="text-brand-teal hover:underline font-medium"
      >
        Browse Files
      </button>
    </div>
  );
};

export default EmptyState;

