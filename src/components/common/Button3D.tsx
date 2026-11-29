import React from 'react';

type ButtonVariant = 'emerald' | 'sky' | 'amber' | 'rose' | 'violet' | 'slate' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg';

interface Button3DProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  emerald:
    'bg-[#739E53] hover:bg-[#668E48] text-[#FFFDF7] border-[#4F7434] active:border-[#5D8540]',
  sky: 'bg-[#5698B8] hover:bg-[#4989A8] text-[#FFFDF7] border-[#39708C] active:border-[#4989A8]',
  amber:
    'bg-[#F4C056] hover:bg-[#EEB540] text-[#4A3425] border-[#C9912E] active:border-[#D99F38]',
  rose: 'bg-[#DE6974] hover:bg-[#D15A65] text-[#FFFDF7] border-[#B04550] active:border-[#C5505B]',
  violet:
    'bg-[#8667A8] hover:bg-[#775899] text-[#FFFDF7] border-[#614480] active:border-[#715291]',
  slate:
    'bg-[#5C4435] hover:bg-[#4A3425] text-[#FFFDF7] border-[#38261B] active:border-[#4A3425]',
  outline:
    'bg-[#FFFDF7] hover:bg-[#F7ECD8] text-[#4A3425] border-2 border-[#DEC9A6] border-b-4 hover:border-[#CBB087]',
};

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-xs rounded-xl',
  md: 'px-4 py-2.5 text-sm rounded-2xl',
  lg: 'px-5 py-3.5 text-base rounded-2xl',
};

export const Button3D: React.FC<Button3DProps> = ({
  variant = 'emerald',
  size = 'md',
  fullWidth = false,
  className = '',
  disabled,
  children,
  ...rest
}) => {
  const baseBorder = variant === 'outline' ? '' : 'border-b-4';

  return (
    <button
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-extrabold tracking-wide transition-all duration-100 select-none cursor-pointer ${baseBorder} ${VARIANT_STYLES[variant]} ${SIZE_STYLES[size]} ${
        fullWidth ? 'w-full' : ''
      } active:translate-y-0.5 active:border-b-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:translate-y-0 ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
