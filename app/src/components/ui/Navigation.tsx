import React, { forwardRef } from 'react';

interface TabItem<T extends string = string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  badge?: number | string;
}

interface TabsProps<T extends string = string> {
  value: T;
  options: TabItem<T>[];
  onChange: (value: T) => void;
  variant?: 'underline' | 'pills' | 'buttons';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(
  ({ value, options, onChange, variant = 'underline', size = 'md', className = '' }, ref) => {
    const baseClass = 'design-tabs';
    const variantClass = `variant-${variant}`;
    const sizeClass = `size-${size}`;

    const classes = [baseClass, variantClass, sizeClass, className].filter(Boolean).join(' ');

    return (
      <div ref={ref} className={classes} role="tablist">
        {options.map((option) => (
          <button
            key={option.value}
            role="tab"
            aria-selected={value === option.value}
            className={`design-tab ${value === option.value ? 'active' : ''} ${option.disabled ? 'disabled' : ''}`}
            onClick={() => !option.disabled && onChange(option.value)}
            disabled={option.disabled}
          >
            {option.icon && <span className="tab-icon">{option.icon}</span>}
            <span className="tab-label">{option.label}</span>
            {option.badge && <span className="tab-badge">{option.badge}</span>}
          </button>
        ))}
      </div>
    );
  },
) as React.FC<TabsProps>;

Tabs.displayName = 'Tabs';

interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items,
  separator = '/',
  className = '',
}) => {
  return (
    <nav className={`design-breadcrumbs ${className}`.trim()}>
      <ol className="breadcrumb-list">
        {items.map((item, index) => (
          <li key={index} className="breadcrumb-item">
            {item.href || item.onClick ? (
              <a
                href={item.href}
                onClick={(e) => {
                  if (item.onClick) {
                    e.preventDefault();
                    item.onClick();
                  }
                }}
              >
                {item.label}
              </a>
            ) : (
              <span>{item.label}</span>
            )}
            {index < items.length - 1 && <span className="breadcrumb-separator">{separator}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
};

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  showFirstLast?: boolean;
  maxPagesToShow?: number;
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  showFirstLast = true,
  maxPagesToShow = 5,
  className = '',
}) => {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const start = Math.max(0, currentPage - Math.floor(maxPagesToShow / 2));
  const end = Math.min(totalPages, start + maxPagesToShow);
  const visiblePages = pages.slice(Math.max(0, end - maxPagesToShow), end);

  return (
    <nav className={`design-pagination ${className}`.trim()}>
      <ul className="pagination-list">
        {showFirstLast && (
          <li>
            <button
              className="pagination-button"
              onClick={() => onPageChange(1)}
              disabled={currentPage === 1}
            >
              First
            </button>
          </li>
        )}
        <li>
          <button
            className="pagination-button"
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </button>
        </li>

        {start > 0 && (
          <>
            {Array.from({ length: Math.min(2, start) }, (_, i) => (
              <li key={i}>
                <button className="pagination-button" onClick={() => onPageChange(i + 1)}>
                  {i + 1}
                </button>
              </li>
            ))}
            {start > 2 && <li className="pagination-ellipsis">...</li>}
          </>
        )}

        {visiblePages.map((page) => (
          <li key={page}>
            <button
              className={`pagination-button ${page === currentPage ? 'active' : ''}`}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          </li>
        ))}

        {end < totalPages && (
          <>
            {end < totalPages - 2 && <li className="pagination-ellipsis">...</li>}
            {Array.from({ length: Math.min(2, totalPages - end) }, (_, i) => (
              <li key={totalPages - i}>
                <button className="pagination-button" onClick={() => onPageChange(totalPages - i)}>
                  {totalPages - i}
                </button>
              </li>
            ))}
          </>
        )}

        <li>
          <button
            className="pagination-button"
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </li>
        {showFirstLast && (
          <li>
            <button
              className="pagination-button"
              onClick={() => onPageChange(totalPages)}
              disabled={currentPage === totalPages}
            >
              Last
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
};
