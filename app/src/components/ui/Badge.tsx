import type React from 'react';

export type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger';
export type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  size = 'md',
  icon,
  iconRight,
  className = '',
  children,
  ...props
}) => {
  const baseClass = 'design-badge';
  const variantClass = `variant-${variant}`;
  const sizeClass = `size-${size}`;

  const classes = [baseClass, variantClass, sizeClass, className].filter(Boolean).join(' ');

  return (
    <span className={classes} {...props}>
      {icon && <span className="badge-icon">{icon}</span>}
      {children}
      {iconRight && <span className="badge-icon-right">{iconRight}</span>}
    </span>
  );
};

interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'secondary';
  removable?: boolean;
  onRemove?: () => void;
}

export const Tag: React.FC<TagProps> = ({
  variant = 'default',
  removable = false,
  onRemove,
  className = '',
  children,
  ...props
}) => {
  const baseClass = 'design-tag';
  const variantClass = `variant-${variant}`;

  const classes = [baseClass, variantClass, className].filter(Boolean).join(' ');

  return (
    <span className={classes} {...props}>
      {children}
      {removable && (
        <button className="tag-remove" onClick={onRemove} aria-label="Remove">
          ×
        </button>
      )}
    </span>
  );
};

interface DividerProps extends React.HTMLAttributes<HTMLHRElement> {
  orientation?: 'horizontal' | 'vertical';
  margin?: string;
}

export const Divider: React.FC<DividerProps> = ({ orientation = 'horizontal', margin, className = '', ...props }) => {
  const baseClass = 'design-divider';
  const orientationClass = `orientation-${orientation}`;
  const style = margin ? { margin } : {};

  const classes = [baseClass, orientationClass, className].filter(Boolean).join(' ');

  return <hr className={classes} style={style} {...props} />;
};

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: string;
  height?: string;
  borderRadius?: string;
  count?: number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = '20px',
  borderRadius = '8px',
  count = 1,
  className = '',
  ...props
}) => {
  const style = { width, height, borderRadius };

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`design-skeleton ${className}`.trim()}
          style={style}
          {...props}
        />
      ))}
    </>
  );
};

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className = '',
  ...props
}) => {
  return (
    <div className={`design-empty-state ${className}`.trim()} {...props}>
      {icon && <div className="empty-state-icon">{icon}</div>}
      <h3 className="empty-state-title">{title}</h3>
      {description && <p className="empty-state-description">{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
};

interface LoadingProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

export const Loading: React.FC<LoadingProps> = ({ size = 'md', text, className = '', ...props }) => {
  const baseClass = 'design-loading';
  const sizeClass = `size-${size}`;

  const classes = [baseClass, sizeClass, className].filter(Boolean).join(' ');

  return (
    <div className={classes} {...props}>
      <div className="loading-spinner" />
      {text && <p className="loading-text">{text}</p>}
    </div>
  );
};
