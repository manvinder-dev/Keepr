import React, { useState, useEffect, useCallback, useRef } from 'react';
import { uploadData, getUrl, remove } from 'aws-amplify/storage';
import { generateClient } from 'aws-amplify/api';
import { fetchUserAttributes, updatePassword } from 'aws-amplify/auth';
import { createFile, deleteFile } from '../graphql/mutations';
import { listFiles as listFilesQuery } from '../graphql/queries';
import { getFileCategory, formatFileSize, sortFiles } from '../utils/fileUtils';
import Toast from './Toast';
import DragDropOverlay from './DragDropOverlay';
import Navbar from './Navbar';
import Toolbar from './Toolbar';
import Sidebar from './Sidebar';
import FileGrid from './FileGrid';
import FileList from './FileList';
import DeleteModal from './DeleteModal';
import SettingsModal from './SettingsModal';
import UploadProgress from './UploadProgress';
import EmptyState from './EmptyState';
import LoadingState from './LoadingState';
import WelcomeHero from './WelcomeHero';
import logoHomeImage from '../Keepr Logo Home.png';

const client = generateClient();

// Signed URL lifetimes in seconds: anyone holding one can open the file until it expires
const OPEN_URL_TTL = 60;
const THUMBNAIL_URL_TTL = 300;

function CloudStorageApp({ signOut, user }) {
  // Data States
  const [files, setFiles] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [userFirstName, setUserFirstName] = useState(null);
  
  // UI View States
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [sortBy, setSortBy] = useState('date'); // 'date' | 'name' | 'size'
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  
  // Notification & Modal States
  const [toasts, setToasts] = useState([]); // Array of toast objects
  const [uploadProgress, setUploadProgress] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // Password States
  const [passwordData, setPasswordData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });

  // Refs for Drag & Drop
  const dragCounter = useRef(0);

  // --- Helpers ---
  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 4000);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // --- Initial Load ---
  useEffect(() => {
    const loadUserAttributes = async () => {
      try {
        const attributes = await fetchUserAttributes();
        const name = attributes.given_name || attributes.preferred_username || attributes.email?.split('@')[0];
        setUserFirstName(name);
      } catch (error) {
        console.error('Error:', error);
      }
    };
    loadUserAttributes();
  }, [user]);

  const fetchFiles = useCallback(async () => {
    try {
      setLoading(true);
      const result = await client.graphql({
        query: listFilesQuery,
        authMode: 'userPool'
      });
      
      if (result.data?.listFiles?.items) {
        // Only image thumbnails need a URL up front; other files get one on demand in openFile
        const filesWithUrls = await Promise.all(
          result.data.listFiles.items.map(async (file) => {
            if (!file.type.startsWith('image/')) return { ...file, url: null };
            try {
              const urlResult = await getUrl({
                key: file.s3Key,
                options: { accessLevel: 'private', validateObjectExistence: false, expiresIn: THUMBNAIL_URL_TTL }
              });
              return { ...file, url: urlResult.url.toString() };
            } catch (error) {
              return { ...file, url: null };
            }
          })
        );
        // Sort files using current sortBy state
        setFiles(sortFiles(filesWithUrls, sortBy));
      }
    } catch (error) {
      console.error('Error fetching files:', error);
      addToast('Failed to load files', 'error');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy]); 

  useEffect(() => { 
    fetchFiles(); 
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSortChange = (newSort) => {
    setSortBy(newSort);
    setFiles(prev => sortFiles(prev, newSort));
  };

  // --- File Handlers ---
  const processUpload = async (fileList) => {
    const uploadedFiles = Array.from(fileList);
    setIsDragOver(false);
    dragCounter.current = 0;

    for (const file of uploadedFiles) {
      try {
        const category = getFileCategory(file.name);
        const s3Key = `${category}/${Date.now()}-${file.name}`;
        
        setUploadProgress({ fileName: file.name, progress: 0 });

        await uploadData({
          key: s3Key,
          data: file,
          options: {
            accessLevel: 'private',
            contentType: file.type,
            onProgress: ({ transferredBytes, totalBytes }) => {
              if (totalBytes) {
                setUploadProgress({ 
                  fileName: file.name, 
                  progress: Math.round((transferredBytes / totalBytes) * 100) 
                });
              }
            }
          }
        }).result;

        let thumbnailUrl = null;
        if (file.type.startsWith('image/')) {
          const urlResult = await getUrl({ key: s3Key, options: { accessLevel: 'private', validateObjectExistence: false, expiresIn: THUMBNAIL_URL_TTL }});
          thumbnailUrl = urlResult.url.toString();
        }

        // Signed URLs are not persisted: they expire and grant access to whoever holds them
        const newFileEntry = await client.graphql({
          query: createFile,
          variables: { input: {
            name: file.name,
            size: file.size,
            type: file.type,
            category: category,
            s3Key: s3Key,
            uploadDate: new Date().toISOString()
          }},
          authMode: 'userPool'
        });

        // Optimistic UI update
        const newFile = { ...newFileEntry.data.createFile, url: thumbnailUrl };
        setFiles(prev => sortFiles([...prev, newFile], sortBy));
        addToast(`Uploaded ${file.name} successfully!`);

      } catch (error) {
        console.error('Upload error:', error);
        addToast(`Error uploading ${file.name}`, 'error');
      }
    }
    setUploadProgress(null);
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDragOver(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    dragCounter.current = 0;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processUpload(e.dataTransfer.files);
    }
  };

  // Opens a file via a freshly signed URL that expires within a minute
  const openFile = async (file) => {
    // Open the tab synchronously so popup blockers allow it, then point it at the URL
    const tab = window.open('', '_blank');
    try {
      const urlResult = await getUrl({
        key: file.s3Key,
        options: { accessLevel: 'private', validateObjectExistence: true, expiresIn: OPEN_URL_TTL }
      });
      if (tab) tab.location.href = urlResult.url.toString();
    } catch (error) {
      if (tab) tab.close();
      addToast(`Could not open ${file.name}`, 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!fileToDelete) return;
    try {
      await remove({ key: fileToDelete.s3Key, options: { accessLevel: 'private' } });
      await client.graphql({
        query: deleteFile,
        variables: { input: { id: fileToDelete.id } },
        authMode: 'userPool'
      });
      setFiles(prev => prev.filter(f => f.id !== fileToDelete.id));
      addToast('File deleted successfully', 'success');
      setIsDeleteModalOpen(false);
      setFileToDelete(null);
    } catch (error) {
      addToast(`Delete failed: ${error.message}`, 'error');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      addToast('New passwords do not match.', 'error');
      return;
    }
    try {
      await updatePassword({
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword
      });
      addToast('Password updated successfully.', 'success');
      setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
      setIsSettingsOpen(false);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // --- Display Helpers ---
  const getFolders = () => {
    const folderMap = new Map();
    files.forEach(file => {
      folderMap.set(file.category, (folderMap.get(file.category) || 0) + 1);
    });
    return Array.from(folderMap.entries()).map(([name, count]) => ({ name, count }));
  };

  const getTotalStorage = () => files.reduce((acc, file) => acc + file.size, 0);

  const displayFiles = files.filter(f => 
    (!selectedFolder || f.category === selectedFolder) &&
    (!searchTerm || f.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleHomeClick = () => {
    setSelectedFolder(null);
    setSearchTerm('');
  };

  return (
    <div 
      className="min-h-screen bg-brand-light font-sans text-brand-dark"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {isDragOver && <DragDropOverlay />}

      {/* Toast Container */}
      <div className="fixed bottom-0 right-0 p-6 z-50 pointer-events-none">
        <div className="flex flex-col gap-2 pointer-events-auto">
          {toasts.map(toast => (
            <Toast key={toast.id} {...toast} onClose={() => removeToast(toast.id)} />
          ))}
        </div>
      </div>

      <Navbar
        logoHomeImage={logoHomeImage}
        userFirstName={userFirstName}
        user={user}
        isUserMenuOpen={isUserMenuOpen}
        setIsUserMenuOpen={setIsUserMenuOpen}
        setIsSettingsOpen={setIsSettingsOpen}
        signOut={signOut}
        onHomeClick={handleHomeClick}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!searchTerm && !selectedFolder && (
          <WelcomeHero userFirstName={userFirstName} filesCount={files.length} />
        )}

        <Toolbar
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          sortBy={sortBy}
          handleSortChange={handleSortChange}
          viewMode={viewMode}
          setViewMode={setViewMode}
          processUpload={processUpload}
        />

        {uploadProgress && <UploadProgress uploadProgress={uploadProgress} />}

        <div className="flex flex-col lg:flex-row gap-8">
          <Sidebar
            files={files}
            selectedFolder={selectedFolder}
            setSelectedFolder={setSelectedFolder}
            getFolders={getFolders}
            getTotalStorage={getTotalStorage}
            formatFileSize={formatFileSize}
          />

          <div className="flex-1 min-h-[500px]">
            {loading ? (
              <LoadingState />
            ) : displayFiles.length === 0 ? (
              <EmptyState processUpload={processUpload} />
            ) : viewMode === 'grid' ? (
              <FileGrid
                displayFiles={displayFiles}
                formatFileSize={formatFileSize}
                openFile={openFile}
                setFileToDelete={setFileToDelete}
                setIsDeleteModalOpen={setIsDeleteModalOpen}
              />
            ) : (
              <FileList
                displayFiles={displayFiles}
                formatFileSize={formatFileSize}
                openFile={openFile}
                setFileToDelete={setFileToDelete}
                setIsDeleteModalOpen={setIsDeleteModalOpen}
              />
            )}
          </div>
        </div>
      </main>

      {isDeleteModalOpen && (
        <DeleteModal
          fileToDelete={fileToDelete}
          setIsDeleteModalOpen={setIsDeleteModalOpen}
          handleDeleteConfirm={handleDeleteConfirm}
        />
      )}

      {isSettingsOpen && (
        <SettingsModal
          setIsSettingsOpen={setIsSettingsOpen}
          passwordData={passwordData}
          setPasswordData={setPasswordData}
          handleChangePassword={handleChangePassword}
        />
      )}
    </div>
  );
}

export default CloudStorageApp;

