import type React from 'react';
import { forwardRef } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger' | 'success' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  isLoading?: boolean;
  isFullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, BaseButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'md',
      icon,
      iconRight,
      isLoading = false,
      isFullWidth = false,
      className = '',
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const baseClass = 'design-button';
    const variantClass = `variant-${variant}`;
    const sizeClass = `size-${size}`;
    const fullWidthClass = isFullWidth ? 'full-width' : '';
    const disabledClass = disabled || isLoading ? 'disabled' : '';
    const loadingClass = isLoading ? 'loading' : '';

    const classes = [baseClass, variantClass, sizeClass, fullWidthClass, disabledClass, loadingClass, className]
      .filter(Boolean)
      .join(' ');

    return (
      <button ref={ref} className={classes} disabled={disabled || isLoading} {...props}>
        {isLoading && <span className="button-spinner" />}
        {icon && !isLoading && <span className="button-icon">{icon}</span>}
        {children && <span className="button-text">{children}</span>}
        {iconRight && !isLoading && <span className="button-icon-right">{iconRight}</span>}
      </button>
    );
  },
);

Button.displayName = 'Button';

export const IconButton = forwardRef<HTMLButtonElement, Omit<BaseButtonProps, 'children'>>(
  ({ variant = 'ghost', size = 'md', icon, className = '', ...props }, ref) => {
    const baseClass = 'design-icon-button';
    const variantClass = `variant-${variant}`;
    const sizeClass = `size-${size}`;

    const classes = [baseClass, variantClass, sizeClass, className].filter(Boolean).join(' ');

    return (
      <button ref={ref} className={classes} {...props}>
        {icon}
      </button>
    );
  },
);

IconButton.displayName = 'IconButton';
