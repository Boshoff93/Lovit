import React, { CSSProperties, RefObject, useRef } from 'react';
import useScrollFade from '../hooks/useScrollFade';
import './ScrollFade.css';

export default function ScrollFade({ children, className = '', contentClassName = '', label, axis = 'vertical', style, viewportRef }: {
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  label: string;
  axis?: 'vertical' | 'horizontal';
  style?: CSSProperties;
  viewportRef?: RefObject<HTMLDivElement | null>;
}) {
  const internalRef = useRef<HTMLDivElement>(null);
  const ref = viewportRef || internalRef;
  const fade = useScrollFade(ref, axis);
  return <div ref={ref} role="region" aria-label={label} tabIndex={0}
    className={`gd-scroll-view is-${axis} ${className}`}
    data-scroll-start={fade['data-scroll-start']} data-scroll-end={fade['data-scroll-end']}
    style={{ ...style, ...fade.style }}>
    <div className={`gd-scroll-content ${contentClassName}`}>{children}</div>
  </div>;
}
