import React, { useState } from 'react';
import { Smartphone } from 'lucide-react';

export const LegendaryOneLogo: React.FC<{ className?: string }> = ({ className = 'h-7 w-7' }) => {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div
        className={`${className} flex items-center justify-center rounded-md bg-blue-800 text-white font-bold text-xs shadow-xs`}
        title="Legendary One"
      >
        L1
      </div>
    );
  }

  return (
    <img
      src="https://www.legendaryone.in/logo.png"
      alt="Legendary One"
      className={`${className} object-contain rounded-sm`}
      onError={() => setImgError(true)}
    />
  );
};

export const LeoAppIcon: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const dim = size === 'sm' ? 'h-6 w-6' : size === 'lg' ? 'h-11 w-11' : 'h-8 w-8';
  const iconDim = size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-6 w-6' : 'h-4 w-4';
  return (
    <div
      className={`${dim} flex items-center justify-center rounded-md bg-gradient-to-br from-blue-700 to-blue-900 text-white shadow-xs border border-blue-600/40 shrink-0`}
    >
      <Smartphone className={iconDim} />
    </div>
  );
};
