import React from 'react';

export interface NavigationItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: number | string;
  active?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}

interface SidebarProps {
  items: NavigationItem[];
  collapsed?: boolean;
  onCollapse?: (collapsed: boolean) => void;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  items,
  collapsed = false,
  onCollapse,
  header,
  footer,
  className = '',
}) => {
  const sidebarClass = ['design-sidebar', collapsed ? 'collapsed' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <aside className={sidebarClass}>
      {header && <div className="sidebar-header">{header}</div>}

      <nav className="sidebar-nav">
        {items.map((item) => (
          <button
            key={item.id}
            className={`sidebar-item ${item.active ? 'active' : ''} ${item.disabled ? 'disabled' : ''}`}
            onClick={item.onClick}
            disabled={item.disabled}
            title={item.label}
            aria-label={item.label}
          >
            {item.icon && <span className="sidebar-item-icon">{item.icon}</span>}
            <span className="sidebar-item-label">{item.label}</span>
            {item.badge && <span className="sidebar-item-badge">{item.badge}</span>}
          </button>
        ))}
      </nav>

      {footer && <div className="sidebar-footer">{footer}</div>}

      {onCollapse && (
        <button
          className="sidebar-collapse-btn"
          onClick={() => onCollapse(!collapsed)}
          aria-label="Toggle sidebar"
        >
          {collapsed ? '⮕' : '⮜'}
        </button>
      )}
    </aside>
  );
};

interface TopBarProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  search?: React.ReactNode;
  className?: string;
}

export const TopBar: React.FC<TopBarProps> = ({
  title,
  subtitle,
  action,
  search,
  className = '',
}) => {
  const topbarClass = ['design-topbar', className].filter(Boolean).join(' ');

  return (
    <header className={topbarClass}>
      <div className="topbar-content">
        <div className="topbar-title-group">
          {title && <h1 className="topbar-title">{title}</h1>}
          {subtitle && <p className="topbar-subtitle">{subtitle}</p>}
        </div>

        {search && <div className="topbar-search">{search}</div>}

        {action && <div className="topbar-action">{action}</div>}
      </div>
    </header>
  );
};

interface BottomNavProps {
  items: NavigationItem[];
  className?: string;
}

export const BottomNav: React.FC<BottomNavProps> = ({ items, className = '' }) => {
  const bottomNavClass = ['design-bottom-nav', className].filter(Boolean).join(' ');

  return (
    <nav className={bottomNavClass} role="navigation" aria-label="Mobile navigation">
      {items.map((item) => (
        <button
          key={item.id}
          className={`bottom-nav-item ${item.active ? 'active' : ''} ${item.disabled ? 'disabled' : ''}`}
          onClick={item.onClick}
          disabled={item.disabled}
          title={item.label}
          aria-label={item.label}
          aria-current={item.active ? 'page' : undefined}
        >
          {item.icon && <span className="bottom-nav-icon">{item.icon}</span>}
          <span className="bottom-nav-label">{item.label}</span>
          {item.badge && <span className="bottom-nav-badge">{item.badge}</span>}
        </button>
      ))}
    </nav>
  );
};

interface TabBarProps {
  items: NavigationItem[];
  className?: string;
}

export const TabBar: React.FC<TabBarProps> = ({ items, className = '' }) => {
  const tabbarClass = ['design-tabbar', className].filter(Boolean).join(' ');

  return (
    <nav className={tabbarClass} role="tablist" aria-label="Navigation tabs">
      {items.map((item) => (
        <button
          key={item.id}
          role="tab"
          className={`tabbar-item ${item.active ? 'active' : ''} ${item.disabled ? 'disabled' : ''}`}
          onClick={item.onClick}
          disabled={item.disabled}
          aria-selected={item.active}
          aria-label={item.label}
        >
          {item.icon && <span className="tabbar-item-icon">{item.icon}</span>}
          <span className="tabbar-item-label">{item.label}</span>
          {item.badge && <span className="tabbar-item-badge">{item.badge}</span>}
        </button>
      ))}
    </nav>
  );
};

interface BreadcrumbNavProps {
  items: Array<{ label: string; href?: string; onClick?: () => void }>;
  className?: string;
}

export const BreadcrumbNav: React.FC<BreadcrumbNavProps> = ({ items, className = '' }) => {
  const breadcrumbClass = ['design-breadcrumb-nav', className]
    .filter(Boolean)
    .join(' ');

  return (
    <nav className={breadcrumbClass} aria-label="Breadcrumb navigation">
      <ol className="breadcrumb-items">
        {items.map((item, index) => (
          <li key={index} className="breadcrumb-item">
            {item.href || item.onClick ? (
              <a
                href={item.href || '#'}
                onClick={(e) => {
                  if (item.onClick) {
                    e.preventDefault();
                    item.onClick();
                  }
                }}
                className="breadcrumb-link"
              >
                {item.label}
              </a>
            ) : (
              <span className="breadcrumb-text">{item.label}</span>
            )}
            {index < items.length - 1 && <span className="breadcrumb-separator">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
};

interface NavLayoutProps {
  sidebar?: React.ReactNode;
  topbar?: React.ReactNode;
  tabbar?: React.ReactNode;
  children?: React.ReactNode;
  bottomNav?: React.ReactNode;
  className?: string;
}

export const NavLayout: React.FC<NavLayoutProps> = ({
  sidebar,
  topbar,
  tabbar,
  children,
  bottomNav,
  className = '',
}) => {
  const layoutClass = ['design-nav-layout', className].filter(Boolean).join(' ');

  return (
    <div className={layoutClass}>
      {sidebar && <div className="nav-layout-sidebar">{sidebar}</div>}

      <div className="nav-layout-main">
        {topbar && <div className="nav-layout-topbar">{topbar}</div>}

        {tabbar && <div className="nav-layout-tabbar">{tabbar}</div>}

        <main className="nav-layout-content">{children}</main>
      </div>

      {bottomNav && <div className="nav-layout-bottom-nav">{bottomNav}</div>}
    </div>
  );
};
