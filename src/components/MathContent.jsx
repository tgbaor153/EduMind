import React, { Children, cloneElement, isValidElement, useEffect, useState } from 'react';

const MATH_DELIMITERS = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|(?<!\\)\$(?!\$)(?:\\.|[^$\n])+?(?<!\\)\$(?!\$))/g;

function renderTextWithMath(value, keyPrefix, katex) {
  if (!katex) return value;
  const parts = String(value).split(MATH_DELIMITERS);
  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    const displayMode = part.startsWith('$$') || part.startsWith('\\[');
    const isMath = displayMode || part.startsWith('\\(') || (part.startsWith('$') && part.endsWith('$'));
    if (!isMath) return part;

    const expression = (displayMode
      ? part.startsWith('$$') ? part.slice(2, -2) : part.slice(2, -2)
      : part.startsWith('\\(') ? part.slice(2, -2) : part.slice(1, -1))
      .trim()
      .replace(/\\{2,}(?=[A-Za-z&%])/g, '\\');
    try {
      const html = katex.renderToString(expression, {
        displayMode,
        throwOnError: true,
        strict: 'ignore',
        trust: false,
      });
      return <span key={key} className={displayMode ? 'math-rendered math-rendered-display' : 'math-rendered'} dangerouslySetInnerHTML={{ __html: html }} />;
    } catch {
      return <span key={key}>{part}</span>;
    }
  });
}

function containsMath(children) {
  let found = false;
  Children.forEach(children, (child) => {
    if (found) return;
    if (typeof child === 'string' && MATH_DELIMITERS.test(child)) found = true;
    else if (Array.isArray(child) && containsMath(child)) found = true;
    else if (isValidElement(child) && child.props.children != null && containsMath(child.props.children)) found = true;
  });
  MATH_DELIMITERS.lastIndex = 0;
  return found;
}

function renderNestedChildren(children, katex, keyPrefix = 'math') {
  return Children.map(children, (child, index) => {
    const key = `${keyPrefix}-${index}`;
    if (typeof child === 'string' || typeof child === 'number') return renderTextWithMath(child, key, katex);
    if (Array.isArray(child)) return renderNestedChildren(child, katex, key);
    if (isValidElement(child) && child.props.children != null) {
      return cloneElement(child, undefined, renderNestedChildren(child.props.children, katex, key));
    }
    return child;
  });
}

export function MathContent({ children, className = '', as: Tag = 'div', ...props }) {
  const [katex, setKatex] = useState(null);
  const hasMath = containsMath(children);

  useEffect(() => {
    if (!hasMath || katex) return undefined;
    let active = true;
    Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([module]) => {
      if (active) setKatex(module.default || module);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [hasMath, katex]);

  return <Tag {...props} data-math-content="true" className={`math-content ${className}`.trim()}>{renderNestedChildren(children, katex)}</Tag>;
}
