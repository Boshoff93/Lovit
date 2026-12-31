import React, { forwardRef, useRef } from 'react';
import { useForkRef } from '@mui/material/utils';
import useScrollFade from '../hooks/useScrollFade';
import './ScrollFade.css';

/** Preserve MUI's paper geometry, focus and keyboard handling on scrollable menus. */
const ScrollFadeSurface = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(function ScrollFadeSurface({ children, className = '', ...props }, forwardedRef) {
  const ref = useRef<HTMLDivElement>(null);
  const mergedRef = useForkRef(ref, forwardedRef);
  const fade = useScrollFade(ref);
  return <div {...props} className={`gd-scroll-surface ${className}`} ref={mergedRef}
    data-scroll-start={fade['data-scroll-start']} data-scroll-end={fade['data-scroll-end']}>
    <span className="gd-scroll-surface-start" aria-hidden="true" />
    {children}
    <span className="gd-scroll-surface-end" aria-hidden="true" />
  </div>;
});
export default ScrollFadeSurface;
