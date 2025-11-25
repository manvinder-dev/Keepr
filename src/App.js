import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Authenticator, ThemeProvider } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import { uploadData, getUrl, remove } from 'aws-amplify/storage';
import { generateClient } from 'aws-amplify/api';
import { fetchUserAttributes, updatePassword } from 'aws-amplify/auth';
import { createFile, deleteFile } from './graphql/mutations';
import { listFiles as listFilesQuery } from './graphql/queries';
import { 
  Upload, File as FileIcon, Folder, LogOut, Search, Grid, 
  List as ListIcon, Eye, Trash2, Settings, X, ChevronDown,
  Cloud, CheckCircle, AlertCircle, ArrowUp, Clock, HardDrive
} from 'lucide-react'
import logoImage from './Keepr Logo.png';
import logoHomeImage from './Keepr Logo Home.png';

const client = generateClient();

// --- Theme Configuration for Authenticator ---
const theme = {
  name: 'keepr-theme',
  tokens: {
    colors: {
      primary: {
        10: '#E0F2F1',
        20: '#B2DFDB',
        40: '#4DB6AC',
        60: '#2A9D8F', // Brand Teal
        80: '#268D80',
        90: '#264653', // Brand Dark
        100: '#1D3540',
      },
    },
    components: {
      authenticator: {
        router: {
          backgroundColor: { value: '#ffffff' },
          boxShadow: { value: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' },
        },
        form: {
          padding: { value: '2rem' },
        },
      },
      button: {
        primary: {
          backgroundColor: { value: '#2A9D8F' }, // Brand Teal
          _hover: { backgroundColor: { value: '#268D80' } },
        },
        link: {
          color: { value: '#2A9D8F' },
        }
      },
      tabs: {
        item: {
          _active: {
            color: { value: '#2A9D8F' },
            borderColor: { value: '#2A9D8F' },
          },
        },
      },
    },
  },
};

// --- Form Fields Configuration ---
const formFields = {
  signUp: {
    given_name: {
      order: 1,
      label: 'First Name',
      placeholder: 'Enter your first name',
      isRequired: true,
    },
    family_name: {
      order: 2,
      label: 'Last Name',
      placeholder: 'Enter your last name',
      isRequired: true,
    },
    preferred_username: {
      order: 3,
      label: 'Preferred Username',
      placeholder: 'Enter your preferred username',
      isRequired: true,
    },
    email: {
      order: 4,
      label: 'Email',
      placeholder: 'Enter your email',
      isRequired: true,
    },
    password: {
      order: 5,
      label: 'Password',
      placeholder: 'Enter your password',
      isRequired: true,
    },
    confirm_password: {
      order: 6,
      label: 'Confirm Password',
      placeholder: 'Please confirm your password',
      isRequired: true,
    },
  },
};

// --- Utility Components ---

// Animated Toast Notification
const Toast = ({ message, type, onClose }) => (
  <div className={`fixed bottom-5 right-5 z-50 flex items-center p-4 rounded-lg shadow-lg animate-slide-in-right ${
    type === 'error' ? 'bg-white border-l-4 border-brand-red text-gray-800' : 'bg-brand-dark border-l-4 border-brand-sand text-white'
  }`}>
    {type === 'error' ? <AlertCircle size={20} className="text-brand-red mr-3" /> : <CheckCircle size={20} className="text-brand-sand mr-3" />}
    <p className="font-medium text-sm">{message}</p>
    <button onClick={onClose} className="ml-4 hover:opacity-70"><X size={16} /></button>
  </div>
);

// Drag & Drop Full Screen Overlay
const DragDropOverlay = () => (
  <div className="fixed inset-0 z-50 bg-brand-teal/90 backdrop-blur-sm flex flex-col items-center justify-center text-white border-4 border-white border-dashed m-4 rounded-3xl animate-fade-in-up">
    <Cloud size={80} className="mb-4 animate-bounce" />
    <h2 className="text-3xl font-bold mb-2">Drop files to upload</h2>
    <p className="text-brand-light opacity-80">Release your mouse to start the transfer</p>
  </div>
);

// Revised File Segregation Logic (By Extension)
const getFileCategory = (fileName) => {
  const parts = fileName.split('.');
  if (parts.length < 2) return 'FILE';
  // Extract extension and use it as the folder name directly
  return parts.pop().toUpperCase();
};

// --- Custom Header for Authenticator ---
const components = {
  Header() {
    return (
      <div className="flex justify-center py-8 bg-white">
        <img src={logoImage} alt="Keepr Logo" className="w-48 h-auto drop-shadow-sm" />
      </div>
    );
  },
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <div className="min-h-screen flex flex-col bg-white">
        <Authenticator formFields={formFields} components={components} variation="default">
          {({ signOut, user }) => <CloudStorageApp signOut={signOut} user={user} />}
        </Authenticator>
      </div>
    </ThemeProvider>
  );
}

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
        const filesWithUrls = await Promise.all(
          result.data.listFiles.items.map(async (file) => {
            try {
              const urlResult = await getUrl({
                key: file.s3Key,
                options: { validateObjectExistence: false, expiresIn: 3600 }
              });
              return { ...file, url: urlResult.url.toString() };
            } catch (error) {
              return { ...file, url: null };
            }
          })
        );
        // Sort files initially
        const sorted = sortFiles(filesWithUrls, sortBy);
        setFiles(sorted);
      }
    } catch (error) {
      console.error('Error fetching files:', error);
      addToast('Failed to load files', 'error');
    } finally {
      setLoading(false);
    }
  }, [sortBy]); 

  useEffect(() => { fetchFiles(); }, []);

  // --- Sorting Logic ---
  const sortFiles = (filesToSort, criterion) => {
    return [...filesToSort].sort((a, b) => {
      if (criterion === 'name') return a.name.localeCompare(b.name);
      if (criterion === 'size') return b.size - a.size;
      return new Date(b.createdAt || b.uploadDate) - new Date(a.createdAt || a.uploadDate);
    });
  };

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
        // New logic: Folder name is simply the file type/extension
        const category = getFileCategory(file.name);
        const s3Key = `${category}/${Date.now()}-${file.name}`;
        
        setUploadProgress({ fileName: file.name, progress: 0 });

        await uploadData({
          key: s3Key,
          data: file,
          options: {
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

        const urlResult = await getUrl({ key: s3Key, options: { validateObjectExistence: false, expiresIn: 3600 }});

        const newFileEntry = await client.graphql({
          query: createFile,
          variables: { input: {
            name: file.name,
            size: file.size,
            type: file.type,
            category: category, // Stores the extension as category (Folder)
            s3Key: s3Key,
            url: urlResult.url.toString(),
            uploadDate: new Date().toISOString()
          }},
          authMode: 'userPool'
        });

        // Optimistic UI update
        const newFile = { ...newFileEntry.data.createFile, url: urlResult.url.toString() };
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

  const handleDeleteConfirm = async () => {
    if (!fileToDelete) return;
    try {
      await remove({ key: fileToDelete.s3Key });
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
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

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

  return (
    <div 
      className="min-h-screen bg-brand-light font-sans text-brand-dark"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Interactive Overlay */}
      {isDragOver && <DragDropOverlay />}

      {/* Toast Container */}
      <div className="fixed bottom-0 right-0 p-6 z-50 pointer-events-none">
        <div className="flex flex-col gap-2 pointer-events-auto">
          {toasts.map(toast => (
            <Toast key={toast.id} {...toast} onClose={() => removeToast(toast.id)} />
          ))}
        </div>
      </div>

      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-brand-gray sticky top-0 z-40 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center cursor-pointer" onClick={() => {setSelectedFolder(null); setSearchTerm('');}}>
              <img src={logoHomeImage} alt="Keepr" className="h-8 w-auto mr-3 hover:scale-105 transition-transform" />
              <span className="text-xl font-bold text-brand-teal tracking-tight">Keepr</span>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="relative group">
                <button 
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center space-x-2 text-sm font-medium text-brand-dark hover:text-brand-teal transition-colors px-3 py-2 rounded-full hover:bg-brand-light"
                >
                  <div className="w-8 h-8 rounded-full bg-brand-teal text-white flex items-center justify-center font-bold">
                    {userFirstName ? userFirstName[0].toUpperCase() : 'U'}
                  </div>
                  <span className="hidden sm:block">{userFirstName || 'User'}</span>
                  <ChevronDown size={14} className={`transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-brand-gray py-2 animate-fade-in-up">
                    <div className="px-4 py-3 border-b border-gray-100">
                       <p className="text-sm font-medium text-brand-dark">Signed in as</p>
                       <p className="text-xs text-gray-500 truncate">{user?.signInDetails?.loginId || 'user'}</p>
                    </div>
                    <button onClick={() => { setIsSettingsOpen(true); setIsUserMenuOpen(false); }} className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-brand-light hover:text-brand-teal">
                      <Settings size={16} className="mr-3" /> Settings
                    </button>
                    <button onClick={signOut} className="flex items-center w-full px-4 py-2 text-sm text-brand-red hover:bg-red-50">
                      <LogOut size={16} className="mr-3" /> Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Hero */}
        {!searchTerm && !selectedFolder && (
          <div className="mb-8 animate-fade-in-up">
            <h1 className="text-3xl font-bold text-brand-dark">Welcome, {userFirstName}!</h1>
            <p className="text-gray-500 mt-1">You have <span className="text-brand-teal font-semibold">{files.length} files</span> stored securely.</p>
          </div>
        )}

        {/* Toolbar */}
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
            {/* Sort Dropdown */}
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
              <button onClick={() => setViewMode('grid')} className={`p-2 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-brand-teal' : 'text-gray-400 hover:text-gray-600'}`}>
                <Grid size={18} />
              </button>
              <button onClick={() => setViewMode('list')} className={`p-2 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-brand-teal' : 'text-gray-400 hover:text-gray-600'}`}>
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

        {uploadProgress && (
          <div className="mb-6 bg-white p-4 rounded-xl border border-brand-gray shadow-lg animate-fade-in-up">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-bold text-brand-dark flex items-center">
                <ArrowUp size={16} className="mr-2 text-brand-teal animate-bounce" />
                Uploading {uploadProgress.fileName}
              </span>
              <span className="text-sm font-medium text-brand-teal">{uploadProgress.progress}%</span>
            </div>
            <div className="w-full bg-brand-light rounded-full h-2 overflow-hidden">
              <div className="bg-gradient-to-r from-brand-teal to-brand-sand h-2 rounded-full transition-all duration-300" style={{ width: `${uploadProgress.progress}%` }}></div>
            </div>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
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

            {/* Storage Widget */}
            <div className="bg-brand-dark rounded-xl shadow-md p-5 text-white animate-fade-in-up" style={{animationDelay: '0.2s'}}>
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-white/10 rounded-lg"><HardDrive size={20} className="text-brand-sand" /></div>
                <span className="text-xs font-medium text-brand-sand bg-brand-sand/10 px-2 py-1 rounded">Pro Plan</span>
              </div>
              <h3 className="text-sm font-medium opacity-90 mb-1">Storage Used</h3>
              <p className="text-2xl font-bold mb-3">{formatFileSize(getTotalStorage())}</p>
              <div className="w-full bg-white/10 rounded-full h-1.5 mb-2">
                <div className="bg-brand-sand h-1.5 rounded-full" style={{ width: '15%' }}></div>
              </div>
              <p className="text-xs opacity-60">15% of your 5GB storage</p>
            </div>
          </aside>

          {/* File Grid/List */}
          <div className="flex-1 min-h-[500px]">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 animate-pulse">
                 <div className="h-12 w-12 border-4 border-brand-teal border-t-transparent rounded-full animate-spin mb-4"></div>
                 <p className="text-brand-teal font-medium">Loading your assets...</p>
              </div>
            ) : displayFiles.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-300 animate-fade-in-up">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-light mb-4 text-brand-teal">
                  <Cloud size={32} />
                </div>
                <h3 className="text-lg font-medium text-brand-dark">No files found</h3>
                <p className="text-gray-500 max-w-sm mx-auto mt-2 mb-6">Upload files by dragging them here or clicking the upload button.</p>
                <button onClick={() => document.querySelector('input[type="file"]').click()} className="text-brand-teal hover:underline font-medium">Browse Files</button>
              </div>
            ) : viewMode === 'grid' ? (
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
                      
                      {/* Overlay Actions */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2 backdrop-blur-[2px]">
                        <button onClick={() => window.open(file.url, '_blank')} className="p-2 bg-white text-brand-dark rounded-full hover:text-brand-teal hover:scale-110 transition-all" title="View">
                          <Eye size={16} />
                        </button>
                        <button onClick={() => { setFileToDelete(file); setIsDeleteModalOpen(true); }} className="p-2 bg-white text-brand-red rounded-full hover:bg-red-50 hover:scale-110 transition-all" title="Delete">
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
            ) : (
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
                    {displayFiles.map((file, index) => (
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
                          <button onClick={() => window.open(file.url, '_blank')} className="text-gray-400 hover:text-brand-teal mr-4 transition-colors"><Eye size={18} /></button>
                          <button onClick={() => { setFileToDelete(file); setIsDeleteModalOpen(true); }} className="text-gray-400 hover:text-brand-red transition-colors"><Trash2 size={18} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Delete Modal */}
      {isDeleteModalOpen && (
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
              <button onClick={() => setIsDeleteModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">Cancel</button>
              <button onClick={handleDeleteConfirm} className="px-4 py-2 text-sm font-medium text-white bg-brand-red rounded-lg hover:bg-red-700 shadow-md hover:shadow-lg transition-all">Delete File</button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-bounce-slight">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-brand-light/50">
              <h3 className="text-lg font-bold text-brand-dark flex items-center"><Settings size={20} className="mr-2 text-brand-teal" /> Settings</h3>
              <button onClick={() => setIsSettingsOpen(false)} className="p-1 hover:bg-gray-100 rounded-full transition-colors"><X size={20} className="text-gray-400" /></button>
            </div>
            
            <div className="p-8">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-6">Security</h4>
              <form onSubmit={handleChangePassword} className="space-y-5">
                <div className="group">
                  <label className="block text-sm font-medium text-brand-dark mb-1">Current Password</label>
                  <input 
                    type="password" required
                    className="w-full px-4 py-2.5 border border-brand-gray rounded-lg focus:ring-2 focus:ring-brand-teal/20 focus:border-brand-teal transition-all outline-none"
                    value={passwordData.oldPassword}
                    onChange={e => setPasswordData({...passwordData, oldPassword: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-brand-dark mb-1">New Password</label>
                  <input 
                    type="password" required
                    className="w-full px-4 py-2.5 border border-brand-gray rounded-lg focus:ring-2 focus:ring-brand-teal/20 focus:border-brand-teal transition-all outline-none"
                    value={passwordData.newPassword}
                    onChange={e => setPasswordData({...passwordData, newPassword: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-brand-dark mb-1">Confirm New Password</label>
                  <input 
                    type="password" required
                    className="w-full px-4 py-2.5 border border-brand-gray rounded-lg focus:ring-2 focus:ring-brand-teal/20 focus:border-brand-teal transition-all outline-none"
                    value={passwordData.confirmPassword}
                    onChange={e => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                  />
                </div>

                <div className="pt-4 flex justify-end">
                  <button type="submit" className="px-6 py-2.5 bg-brand-teal text-white text-sm font-bold rounded-lg hover:bg-teal-600 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;