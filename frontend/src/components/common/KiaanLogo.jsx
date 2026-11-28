import React from 'react';

export const KiaanEmblem = () => null;

/**
 * Official La Primorà Brand Logo Component
 * Uses the exact uploaded brand logo asset without distortion, cropping, or recreation.
 */
export const LaPrimoraLogo = ({
  size = 'md',
  variant = 'light', // 'light' (blends cleanly on ivory/white/blush) | 'dark' (contained ivory surface on dark backgrounds)
  className = '',
}) => {
  const sizeClasses = {
    xs: 'h-7 w-auto',
    sm: 'h-9 w-auto',
    sidebar: 'h-10 w-auto',
    md: 'h-11 sm:h-12 w-auto',
    lg: 'h-14 sm:h-16 w-auto',
    xl: 'h-16 sm:h-20 w-auto',
  };

  if (variant === 'dark') {
    return (
      <div
        className={`inline-flex items-center justify-center bg-[#FAF3F4] px-3 py-1.5 rounded-xl border border-white/20 select-none overflow-hidden max-w-full ${className}`}
      >
        <img
          src="/images/la-primora-logo.jpg"
          alt="La Primorà — Style That Speaks Louder"
          className={`${sizeClasses[size] || sizeClasses.md} max-w-full object-contain`}
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center justify-center select-none overflow-hidden max-w-full ${className}`}>
      <img
        src="/images/la-primora-logo.jpg"
        alt="La Primorà — Style That Speaks Louder"
        className={`${sizeClasses[size] || sizeClasses.md} max-w-full object-contain mix-blend-multiply`}
      />
    </div>
  );
};

export const KiaanBrandLogo = LaPrimoraLogo;

export default LaPrimoraLogo;
