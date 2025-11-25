import React from 'react';

const WelcomeHero = ({ userFirstName, filesCount }) => {
  return (
    <div className="mb-8 animate-fade-in-up">
      <h1 className="text-3xl font-bold text-brand-dark">Welcome, {userFirstName}!</h1>
      <p className="text-gray-500 mt-1">
        You have <span className="text-brand-teal font-semibold">{filesCount} files</span> stored securely.
      </p>
    </div>
  );
};

export default WelcomeHero;

