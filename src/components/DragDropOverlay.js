import React from 'react';
import { Cloud } from 'lucide-react';

const DragDropOverlay = () => (
  <div className="fixed inset-0 z-50 bg-brand-teal/90 backdrop-blur-sm flex flex-col items-center justify-center text-white border-4 border-white border-dashed m-4 rounded-3xl animate-fade-in-up">
    <Cloud size={80} className="mb-4 animate-bounce" />
    <h2 className="text-3xl font-bold mb-2">Drop files to upload</h2>
    <p className="text-brand-light opacity-80">Release your mouse to start the transfer</p>
  </div>
);

export default DragDropOverlay;

