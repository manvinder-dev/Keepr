import React from 'react';
import logoImage from '../Keepr Logo.png';

const AuthenticatorHeader = () => (
  <div className="flex justify-center py-8 bg-white">
    <img src={logoImage} alt="Keepr Logo" className="w-48 h-auto drop-shadow-sm" />
  </div>
);

export default AuthenticatorHeader;

