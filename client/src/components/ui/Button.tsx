import type { ButtonHTMLAttributes } from 'react';

const variants = {
  primary: 'bg-primary text-on-primary hover:bg-primary/90',
  green: 'bg-academy-green text-white hover:bg-academy-green/90',
  outline: 'border border-outline-variant bg-surface text-on-surface hover:bg-surface-container',
  ghost: 'text-on-surface hover:bg-surface-container',
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
};

export function Button({ variant = 'primary', className = '', ...props }: Props) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition active:scale-[0.98] disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}