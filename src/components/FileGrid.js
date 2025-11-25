import React from 'react';
import { File as FileIcon, Eye, Trash2 } from 'lucide-react';

const FileGrid = ({ displayFiles, formatFileSize, setFileToDelete, setIsDeleteModalOpen }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-6">
      {displayFiles.map((file, index) => (
        <div 
          key={file.id} 
          className="group bg-white border border-brand-gray rounded-xl p-4 hover:shadow-xl hover:border-brand-teal/50 hover:-translate-y-1 transition-all duration-300 relative animate-fade-in-up"
          style={{ animationDelay: `${index * 0.05}s` }}
        >
          <div className="aspect-square bg-brand-light rounded-lg flex items-center justify-center mb-4 text-brand-dark group-hover:bg-brand-teal/5 transition-colors overflow-hidden relative">
            {file.type.startsWith('image/') && file.url ? (
               <img src={file.url} alt={file.name} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
            ) : (
               <FileIcon size={40} strokeWidth={1.5} className="text-brand-teal drop-shadow-sm group-hover:scale-110 transition-transform duration-300" />
            )}
            
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2 backdrop-blur-[2px]">
              <button 
                onClick={() => window.open(file.url, '_blank')} 
                className="p-2 bg-white text-brand-dark rounded-full hover:text-brand-teal hover:scale-110 transition-all" 
                title="View"
              >
                <Eye size={16} />
              </button>
              <button 
                onClick={() => { setFileToDelete(file); setIsDeleteModalOpen(true); }} 
                className="p-2 bg-white text-brand-red rounded-full hover:bg-red-50 hover:scale-110 transition-all" 
                title="Delete"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
          
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-brand-dark truncate" title={file.name}>{file.name}</h3>
            <div className="flex justify-between items-center text-xs text-gray-500">
              <span>{formatFileSize(file.size)}</span>
              <span className="bg-gray-100 px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wide text-brand-dark">{file.category}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default FileGrid;

