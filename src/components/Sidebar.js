import React from 'react';
import { Grid, Folder, HardDrive } from 'lucide-react';

const Sidebar = ({ files, selectedFolder, setSelectedFolder, getFolders, getTotalStorage, formatFileSize }) => {
  return (
    <aside className="w-full lg:w-64 flex-shrink-0 space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-brand-gray p-4 animate-fade-in-up" style={{animationDelay: '0.1s'}}>
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 px-2">Library</h2>
        <button
          onClick={() => setSelectedFolder(null)}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm mb-1 transition-all ${
            !selectedFolder ? 'bg-brand-teal/10 text-brand-teal font-medium' : 'text-gray-600 hover:bg-brand-light hover:pl-4'
          }`}
        >
          <div className="flex items-center"><Grid size={16} className="mr-3" /> All Files</div>
          <span className="text-xs bg-white border border-gray-200 px-2 py-0.5 rounded-full text-gray-500">{files.length}</span>
        </button>
        
        <div className="space-y-1 mt-2 max-h-[60vh] overflow-y-auto pr-1">
          {getFolders().map(folder => (
            <button
              key={folder.name}
              onClick={() => setSelectedFolder(folder.name)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all ${
                selectedFolder === folder.name ? 'bg-brand-teal/10 text-brand-teal font-medium' : 'text-gray-600 hover:bg-brand-light hover:pl-4'
              }`}
            >
              <div className="flex items-center"><Folder size={16} className="mr-3 text-brand-sand" /> {folder.name}</div>
              <span className="text-xs bg-white border border-gray-200 px-2 py-0.5 rounded-full text-gray-500">{folder.count}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-brand-dark rounded-xl shadow-md p-5 text-white animate-fade-in-up" style={{animationDelay: '0.2s'}}>
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 bg-white/10 rounded-lg"><HardDrive size={20} className="text-brand-sand" /></div>
          <span className="text-xs font-medium text-brand-sand bg-brand-sand/10 px-2 py-1 rounded">Pro Plan</span>
        </div>
        <h3 className="text-sm font-medium opacity-90 mb-1">Storage Used</h3>
        <p className="text-2xl font-bold">{formatFileSize(getTotalStorage())}</p>
      </div>
    </aside>
  );
};

export default Sidebar;