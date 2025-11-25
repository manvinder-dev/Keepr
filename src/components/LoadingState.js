import React from 'react';

const LoadingState = () => {
  return (
    <div className="flex flex-col items-center justify-center py-20 animate-pulse">
      <div className="h-12 w-12 border-4 border-brand-teal border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-brand-teal font-medium">Loading your assets...</p>
    </div>
  );
};

export default LoadingState;

