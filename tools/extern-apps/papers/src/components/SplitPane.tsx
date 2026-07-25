import React, { useState, useCallback, useRef, useEffect } from 'react';

interface SplitPaneProps {
  direction: 'horizontal' | 'vertical';
  sizes?: number[];
  minSize?: number;
  children: React.ReactNode[];
}

export const SplitPane: React.FC<SplitPaneProps> = ({
  direction,
  sizes: initialSizes,
  minSize = 60,
  children,
}) => {
  const childCount = React.Children.count(children);
  const [sizes, setSizes] = useState<number[]>(() => {
    if (initialSizes && initialSizes.length === childCount) {
      const total = initialSizes.reduce((a, b) => a + b, 0);
      return initialSizes.map((s) => (s / total) * 100);
    }
    // Default: equal distribution
    return Array(childCount).fill(100 / childCount);
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef<{ index: number; startPos: number; startSizes: number[] } | null>(null);

  const handleMouseDown = useCallback(
    (index: number, e: React.MouseEvent) => {
      e.preventDefault();
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const containerSize = direction === 'horizontal' ? rect.width : rect.height;
      const minPercent = (minSize / containerSize) * 100;

      draggingRef.current = {
        index,
        startPos: direction === 'horizontal' ? e.clientX : e.clientY,
        startSizes: [...sizes],
      };

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const drag = draggingRef.current;
        if (!drag) return;

        const currentPos = direction === 'horizontal' ? moveEvent.clientX : moveEvent.clientY;
        const deltaPx = currentPos - drag.startPos;
        const containerEl = containerRef.current;
        if (!containerEl) return;

        const containerRect = containerEl.getBoundingClientRect();
        const containerLen = direction === 'horizontal' ? containerRect.width : containerRect.height;
        const deltaPercent = (deltaPx / containerLen) * 100;

        const newSizes = [...drag.startSizes];
        const leftSize = newSizes[index] + deltaPercent;
        const rightSize = newSizes[index + 1] - deltaPercent;

        if (leftSize >= minPercent && rightSize >= minPercent) {
          newSizes[index] = leftSize;
          newSizes[index + 1] = rightSize;
          setSizes(newSizes);
        }
      };

      const handleMouseUp = () => {
        draggingRef.current = null;
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        if (container) {
          container.style.cursor = 'default';
        }
        document.body.style.userSelect = '';
      };

      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      container.style.cursor = direction === 'horizontal' ? 'col-resize' : 'row-resize';
      document.body.style.userSelect = 'none';
    },
    [direction, minSize, sizes]
  );

  // Update sizes when children change count
  useEffect(() => {
    if (sizes.length !== childCount) {
      setSizes(Array(childCount).fill(100 / childCount));
    }
  }, [childCount, sizes.length]);

  const isHorizontal = direction === 'horizontal';

  return (
    <div
      ref={containerRef}
      style={{
        display: 'flex',
        flexDirection: isHorizontal ? 'row' : 'column',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {React.Children.map(children, (child, index) => {
        const isLast = index === childCount - 1;
        return (
          <React.Fragment key={index}>
            <div
              style={{
                flex: `0 0 ${sizes[index]}%`,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {child}
            </div>
            {!isLast && (
              <div
                onMouseDown={(e) => handleMouseDown(index, e)}
                style={{
                  flex: '0 0 4px',
                  cursor: isHorizontal ? 'col-resize' : 'row-resize',
                  background: 'transparent',
                  zIndex: 10,
                  transition: 'background 0.15s',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.background = 'var(--accent)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.background = 'transparent';
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
