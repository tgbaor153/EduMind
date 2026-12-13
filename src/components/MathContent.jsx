import React, { useEffect, useRef } from 'react';

export function MathContent({ children, className = '', as: Tag = 'div' }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (node && typeof window.renderMathInElement === 'function') {
      try {
        window.renderMathInElement(node, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
          ],
          throwOnError: false,
        });
      } catch { /* Plain text remains readable if KaTeX is unavailable. */ }
    }
  }, [children]);
  return <Tag ref={ref} className={className}>{children}</Tag>;
}
