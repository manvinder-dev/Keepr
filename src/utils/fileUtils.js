/**
 * Get file category based on file extension
 * @param {string} fileName - The name of the file
 * @returns {string} - The file category (extension in uppercase)
 */
export const getFileCategory = (fileName) => {
  const parts = fileName.split('.');
  if (parts.length < 2) return 'FILE';
  return parts.pop().toUpperCase();
};

/**
 * Format file size from bytes to human-readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} - Formatted file size (e.g., "1.5 MB")
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

/**
 * Sort files by a given criterion
 * @param {Array} filesToSort - Array of file objects
 * @param {string} criterion - Sort criterion: 'name', 'size', or 'date'
 * @returns {Array} - Sorted array of files
 */
export const sortFiles = (filesToSort, criterion) => {
  return [...filesToSort].sort((a, b) => {
    if (criterion === 'name') return a.name.localeCompare(b.name);
    if (criterion === 'size') return b.size - a.size;
    return new Date(b.createdAt || b.uploadDate) - new Date(a.createdAt || a.uploadDate);
  });
};

