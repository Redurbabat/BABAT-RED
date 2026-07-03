import React from 'react';

export type CardVariant = 'elevated' | 'outlined' | 'filled';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  clickable?: boolean;
}

export const Card: React.FC<CardProps> = ({ variant = 'outlined', clickable = false, className = '', children, ...props }) => {
  const baseClass = 'design-card';
  const variantClass = `variant-${variant}`;
  const clickableClass = clickable ? 'clickable' : '';

  const classes = [baseClass, variantClass, clickableClass, className].filter(Boolean).join(' ');

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

interface CardHeaderProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

export const CardHeader: React.FC<CardHeaderProps> = ({ title, subtitle, action, className = '', children, ...props }) => {
  return (
    <div className={`design-card-header ${className}`.trim()} {...props}>
      {(title || subtitle) && (
        <div className="design-card-header-content">
          {title && <h3 className="design-card-title">{title}</h3>}
          {subtitle && <p className="design-card-subtitle">{subtitle}</p>}
        </div>
      )}
      {action && <div className="design-card-action">{action}</div>}
      {children}
    </div>
  );
};

interface CardBodyProps {
  className?: string;
  children?: React.ReactNode;
}

export const CardBody: React.FC<CardBodyProps> = ({ className = '', children }) => {
  return (
    <div className={`design-card-body ${className}`.trim()}>
      {children}
    </div>
  );
};

interface CardFooterProps {
  className?: string;
  children?: React.ReactNode;
}

export const CardFooter: React.FC<CardFooterProps> = ({ className = '', children }) => {
  return (
    <div className={`design-card-footer ${className}`.trim()}>
      {children}
    </div>
  );
};
