import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import ScrollFade from './ScrollFade';

let resize: () => void;
beforeEach(() => {
  window.ResizeObserver = class {
    constructor(callback: () => void) { resize = callback; }
    observe() {}
    disconnect() {}
    unobserve() {}
  } as any;
});

test('vertical edges follow actual overflow, scroll position, and content resizing', () => {
  render(<ScrollFade label="Saved videos"><button>Choose video</button></ScrollFade>);
  const view = screen.getByRole('region', { name: 'Saved videos' });
  expect(view).toHaveAttribute('data-scroll-end', 'false');
  Object.defineProperties(view, { clientHeight: { configurable: true, value: 100 }, scrollHeight: { configurable: true, value: 300 } });
  act(() => resize());
  expect(view).toHaveAttribute('data-scroll-start', 'false');
  expect(view).toHaveAttribute('data-scroll-end', 'true');
  fireEvent.scroll(view, { target: { scrollTop: 80 } });
  expect(view).toHaveAttribute('data-scroll-start', 'true');
  expect(view).toHaveAttribute('data-scroll-end', 'true');
  fireEvent.scroll(view, { target: { scrollTop: 200 } });
  expect(view).toHaveAttribute('data-scroll-end', 'false');
  Object.defineProperty(view, 'clientHeight', { value: 400 });
  act(() => resize());
  expect(view).toHaveAttribute('data-scroll-start', 'false');
  expect(view.style.maskImage).toBe('none');
});

test('horizontal lists use their width and preserve normal keyboard focus', () => {
  render(<ScrollFade label="Channels" axis="horizontal"><button>YouTube</button></ScrollFade>);
  const view = screen.getByRole('region', { name: 'Channels' });
  Object.defineProperties(view, { clientWidth: { value: 100 }, scrollWidth: { value: 400 } });
  fireEvent(window, new Event('resize'));
  expect(view).toHaveAttribute('data-scroll-end', 'true');
  fireEvent.scroll(view, { target: { scrollLeft: 300 } });
  expect(view).toHaveAttribute('data-scroll-start', 'true');
  expect(view).toHaveAttribute('data-scroll-end', 'false');
  expect(screen.getByRole('button', { name: 'YouTube' })).toBeEnabled();
  expect(view).toHaveAttribute('tabindex', '0');
});
