import React, { useEffect } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  closeButton?: boolean;
  backdrop?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  size = 'md',
  closeButton = true,
  backdrop = true,
  className = '',
  children,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (backdrop && e.target === e.currentTarget) {
      onClose();
    }
  };

  const sizeClass = `size-${size}`;
  const classes = [
    'design-modal-overlay',
    sizeClass,
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={classes} onClick={handleBackdropClick}>
      <div className="design-modal">
        {(title || closeButton) && (
          <div className="modal-header">
            {title && <h2 className="modal-title">{title}</h2>}
            {closeButton && (
              <button className="modal-close" onClick={onClose} aria-label="Close">
                ✕
              </button>
            )}
          </div>
        )}
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
};

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  actionText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  onAction: () => void | Promise<void>;
  isLoading?: boolean;
  className?: string;
}

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  onClose,
  title,
  description,
  actionText = 'Confirm',
  cancelText = 'Cancel',
  isDestructive = false,
  onAction,
  isLoading = false,
  className = '',
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm" closeButton={false} className={className}>
      <div className="dialog-content">
        <h3 className="dialog-title">{title}</h3>
        {description && <p className="dialog-description">{description}</p>}
      </div>
      <div className="dialog-actions">
        <button className="dialog-button secondary" onClick={onClose} disabled={isLoading}>
          {cancelText}
        </button>
        <button
          className={`dialog-button primary ${isDestructive ? 'destructive' : ''}`}
          onClick={onAction}
          disabled={isLoading}
        >
          {isLoading ? 'Loading...' : actionText}
        </button>
      </div>
    </Modal>
  );
};

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  position?: 'left' | 'right';
  size?: 'sm' | 'md' | 'lg';
  closeButton?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  position = 'left',
  size = 'md',
  closeButton = true,
  className = '',
  children,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const positionClass = `position-${position}`;
  const sizeClass = `size-${size}`;
  const classes = ['design-drawer-overlay', positionClass, sizeClass, className].filter(Boolean).join(' ');

  return (
    <div className={classes} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="design-drawer">
        {(title || closeButton) && (
          <div className="drawer-header">
            {title && <h2 className="drawer-title">{title}</h2>}
            {closeButton && (
              <button className="drawer-close" onClick={onClose} aria-label="Close">
                ✕
              </button>
            )}
          </div>
        )}
        <div className="drawer-body">{children}</div>
      </div>
    </div>
  );
};

interface PopoverProps {
  isOpen: boolean;
  onClose: () => void;
  trigger?: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  closeOnClickOutside?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const Popover: React.FC<PopoverProps> = ({
  isOpen,
  onClose,
  trigger,
  position = 'bottom',
  closeOnClickOutside = true,
  className = '',
  children,
}) => {
  useEffect(() => {
    if (!closeOnClickOutside || !isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if ((e.target as Element).closest('.design-popover') === null) {
        onClose();
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isOpen, onClose, closeOnClickOutside]);

  const positionClass = `position-${position}`;
  const classes = [
    'design-popover',
    positionClass,
    isOpen ? 'open' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={classes}>
      {trigger && <div className="popover-trigger">{trigger}</div>}
      {isOpen && <div className="popover-content">{children}</div>}
    </div>
  );
};
