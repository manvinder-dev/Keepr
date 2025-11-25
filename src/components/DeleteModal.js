import React from 'react';
import { AlertCircle } from 'lucide-react';

const DeleteModal = ({ fileToDelete, setIsDeleteModalOpen, handleDeleteConfirm }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/50 backdrop-blur-sm animate-fade-in-up">
      <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-6 m-4 border-t-4 border-brand-red">
        <div className="flex items-center mb-4 text-brand-red">
          <AlertCircle size={24} className="mr-2" />
          <h3 className="text-lg font-bold">Confirm Deletion</h3>
        </div>
        <p className="text-sm text-gray-600 mb-6 leading-relaxed">
          Are you sure you want to delete <span className="font-semibold text-brand-dark">{fileToDelete?.name}</span>? 
          This action cannot be undone.
        </p>
        <div className="flex justify-end space-x-3">
          <button 
            onClick={() => setIsDeleteModalOpen(false)} 
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleDeleteConfirm} 
            className="px-4 py-2 text-sm font-medium text-white bg-brand-red rounded-lg hover:bg-red-700 shadow-md hover:shadow-lg transition-all"
          >
            Delete File
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;

