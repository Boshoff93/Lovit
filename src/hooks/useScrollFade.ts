import { CSSProperties, RefObject, useLayoutEffect, useState } from 'react';

type Edges = { start: boolean; end: boolean };

/** Fade only the edges with more content, including after async content or resizing. */
export default function useScrollFade<T extends HTMLElement>(ref: RefObject<T | null>, axis: 'vertical' | 'horizontal' = 'vertical') {
  const [edges, setEdges] = useState<Edges>({ start: false, end: false });
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => {
      const position = axis === 'vertical' ? element.scrollTop : element.scrollLeft;
      const extent = axis === 'vertical' ? element.scrollHeight - element.clientHeight : element.scrollWidth - element.clientWidth;
      const next = { start: extent > 1 && position > 1, end: extent > 1 && position < extent - 1 };
      setEdges(previous => previous.start === next.start && previous.end === next.end ? previous : next);
    };
    const resize = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update);
    const observeContent = () => {
      resize?.disconnect();
      resize?.observe(element);
      Array.from(element.children).forEach(child => resize?.observe(child));
      update();
    };
    const mutation = new MutationObserver(observeContent);
    mutation.observe(element, { childList: true, subtree: true });
    element.addEventListener('scroll', update, { passive: true });
    element.addEventListener('load', update, true);
    window.addEventListener('resize', update);
    observeContent();
    return () => {
      resize?.disconnect();
      mutation.disconnect();
      element.removeEventListener('scroll', update);
      element.removeEventListener('load', update, true);
      window.removeEventListener('resize', update);
    };
  }, [ref, axis]);
  const mask = !edges.start && !edges.end ? 'none' : `linear-gradient(to ${axis === 'vertical' ? 'bottom' : 'right'}, transparent, #000 ${edges.start ? 'var(--scroll-fade-size, 24px)' : '0px'}, #000 calc(100% - ${edges.end ? 'var(--scroll-fade-size, 24px)' : '0px'}), transparent)`;
  const style: CSSProperties = { maskImage: mask, WebkitMaskImage: mask };
  return { style, 'data-scroll-start': edges.start, 'data-scroll-end': edges.end };
}
