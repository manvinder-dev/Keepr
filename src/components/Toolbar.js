import React from 'react';
import { Upload, Search, Grid, List as ListIcon } from 'lucide-react';

const Toolbar = ({ searchTerm, setSearchTerm, sortBy, handleSortChange, viewMode, setViewMode, processUpload }) => {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-brand-gray flex flex-col md:flex-row justify-between items-center mb-8 gap-4 animate-fade-in-up sticky top-20 z-30">
      <div className="relative w-full md:w-96 group">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search size={18} className="text-gray-400 group-focus-within:text-brand-teal transition-colors" />
        </div>
        <input
          type="text"
          className="block w-full pl-10 pr-3 py-2.5 border border-brand-gray rounded-lg leading-5 bg-brand-light placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-brand-teal/50 focus:border-brand-teal transition-all"
          placeholder="Search by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      
      <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
        <select 
          value={sortBy}
          onChange={(e) => handleSortChange(e.target.value)}
          className="hidden sm:block pl-3 pr-8 py-2 border border-brand-gray rounded-lg text-sm focus:ring-brand-teal focus:border-brand-teal bg-white cursor-pointer hover:border-brand-teal transition-colors"
        >
          <option value="date">Date Added</option>
          <option value="name">Name (A-Z)</option>
          <option value="size">File Size</option>
        </select>

        <div className="bg-brand-light border border-brand-gray rounded-lg flex p-1">
          <button 
            onClick={() => setViewMode('grid')} 
            className={`p-2 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-brand-teal' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <Grid size={18} />
          </button>
          <button 
            onClick={() => setViewMode('list')} 
            className={`p-2 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-brand-teal' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <ListIcon size={18} />
          </button>
        </div>
        
        <label className="cursor-pointer inline-flex items-center px-5 py-2.5 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-brand-teal hover:bg-teal-600 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200">
          <Upload size={18} className="mr-2" />
          Upload
          <input type="file" multiple className="hidden" onChange={(e) => processUpload(e.target.files)} />
        </label>
      </div>
    </div>
  );
};

export default Toolbar;

