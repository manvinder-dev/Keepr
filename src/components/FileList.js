import React from 'react';
import { File as FileIcon, Eye, Trash2, Clock } from 'lucide-react';

const FileList = ({ displayFiles, formatFileSize, setFileToDelete, setIsDeleteModalOpen }) => {
  return (
    <div className="bg-white border border-brand-gray rounded-xl overflow-hidden shadow-sm animate-fade-in-up">
      <table className="min-w-full divide-y divide-brand-gray">
        <thead className="bg-brand-light">
          <tr>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">File Name</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Uploaded</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Size</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {displayFiles.map((file) => (
            <tr key={file.id} className="hover:bg-brand-light/50 transition-colors group">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-brand-dark flex items-center">
                <div className={`p-2 rounded mr-3 ${file.type.startsWith('image') ? 'bg-purple-100 text-purple-600' : 'bg-brand-teal/10 text-brand-teal'}`}>
                  <FileIcon size={16} />
                </div>
                {file.name}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                  {file.category}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 flex items-center">
                <Clock size={14} className="mr-1.5 text-gray-400" />
                {new Date(file.uploadDate || file.createdAt).toLocaleDateString()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500 font-mono">{formatFileSize(file.size)}</td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium opacity-60 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => window.open(file.url, '_blank')} 
                  className="text-gray-400 hover:text-brand-teal mr-4 transition-colors"
                >
                  <Eye size={18} />
                </button>
                <button 
                  onClick={() => { setFileToDelete(file); setIsDeleteModalOpen(true); }} 
                  className="text-gray-400 hover:text-brand-red transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default FileList;

