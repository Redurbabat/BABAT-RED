import React from 'react';

interface StatusBarProps {
  itemCount: number;
}

export const StatusBar: React.FC<StatusBarProps> = ({ itemCount }) => {
  return (
    <div
      style={{
        height: 24,
        background: 'var(--toolbar-bg)',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 10px',
        flexShrink: 0,
        fontSize: 11,
        color: 'var(--text-muted)',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      <span>
        {itemCount} {itemCount === 1 ? 'item' : 'items'} in this view
      </span>
    </div>
  );
};
