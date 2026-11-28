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
    'bg-emerald-500 hover:bg-emerald-400 text-white border-emerald-600 active:border-emerald-500',
  sky: 'bg-sky-500 hover:bg-sky-400 text-white border-sky-600 active:border-sky-500',
  amber: 'bg-amber-400 hover:bg-amber-300 text-amber-950 border-amber-500 active:border-amber-400',
  rose: 'bg-rose-500 hover:bg-rose-400 text-white border-rose-600 active:border-rose-500',
  violet: 'bg-violet-500 hover:bg-violet-400 text-white border-violet-600 active:border-violet-500',
  slate: 'bg-slate-700 hover:bg-slate-600 text-white border-slate-900 active:border-slate-700',
  outline:
    'bg-white hover:bg-slate-50 text-slate-700 border-2 border-slate-200 border-b-4 hover:border-slate-300',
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
