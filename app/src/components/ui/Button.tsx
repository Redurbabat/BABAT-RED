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
  ariaLabel?: string;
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
      ariaLabel,
      title,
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
      <button
        ref={ref}
        className={classes}
        disabled={disabled || isLoading}
        aria-label={ariaLabel || (typeof children === 'string' ? children : undefined)}
        aria-busy={isLoading}
        title={title}
        {...props}
      >
        {isLoading && <span className="button-spinner" aria-hidden="true" />}
        {icon && !isLoading && <span className="button-icon" aria-hidden="true">{icon}</span>}
        {children && <span className="button-text">{children}</span>}
        {iconRight && !isLoading && <span className="button-icon-right" aria-hidden="true">{iconRight}</span>}
      </button>
    );
  },
);

Button.displayName = 'Button';

export const IconButton = forwardRef<HTMLButtonElement, Omit<BaseButtonProps, 'children'>>(
  ({ variant = 'ghost', size = 'md', icon, className = '', ariaLabel, title, ...props }, ref) => {
    const baseClass = 'design-icon-button';
    const variantClass = `variant-${variant}`;
    const sizeClass = `size-${size}`;

    const classes = [baseClass, variantClass, sizeClass, className].filter(Boolean).join(' ');

    return (
      <button ref={ref} className={classes} aria-label={ariaLabel} title={title} {...props}>
        <span aria-hidden="true">{icon}</span>
      </button>
    );
  },
);

IconButton.displayName = 'IconButton';
