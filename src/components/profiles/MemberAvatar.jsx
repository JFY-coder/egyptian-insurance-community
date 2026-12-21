import { useState } from 'react';

const SIZE_MAP = {
  xs: 'w-7 h-7 text-xs',
  sm: 'w-9 h-9 text-sm',
  md: 'w-12 h-12 text-base',
  lg: 'w-20 h-20 text-2xl',
  xl: 'w-24 h-24 text-3xl',
};

export function MemberAvatar({ name = '', avatarUrl = '', size = 'md', className = '' }) {
  const [imgError, setImgError] = useState(false);
  const sizeClasses = SIZE_MAP[size] || SIZE_MAP.md;
  const initial = (name || 'م').trim().charAt(0).toUpperCase();

  if (avatarUrl && !imgError) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        onError={() => setImgError(true)}
        className={`${sizeClasses} rounded-2xl object-cover ring-1 ring-slate-200 flex-shrink-0 bg-slate-100 ${className}`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${sizeClasses} rounded-2xl bg-gradient-to-br from-navy-900 to-teal-700 text-white font-display font-bold flex items-center justify-center flex-shrink-0 shadow-2xs select-none ${className}`}
    >
      {initial}
    </div>
  );
}
