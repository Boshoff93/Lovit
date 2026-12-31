import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import VideoLibraryPicker from './VideoLibraryPicker';

const videos = Array.from({ length: 21 }, (_, index) => ({ videoId: `video-${index}`, title: `Story ${index}`, songId: '', status: 'completed' as const, createdAt: '', thumbnailUrl: '/preview.jpg' }));
test('at the batch limit, selected videos can be deselected and extra ones cannot be selected', () => {
  const onToggle = jest.fn();
  render(<VideoLibraryPicker videos={videos} selectedIds={videos.slice(0, 20).map(v => v.videoId)} disabled={false} onToggle={onToggle} />);
  expect(screen.getByRole('checkbox', { name: 'Story 20' })).toBeDisabled();
  fireEvent.click(screen.getByRole('checkbox', { name: 'Story 0' }));
  expect(onToggle).toHaveBeenCalledWith(videos[0], false);
  expect(screen.getByRole('status')).toHaveTextContent('20 of 20 selected');
});
test('a failed thumbnail falls back to a non-playing video frame and then to a stable icon', () => {
  const { container } = render(<VideoLibraryPicker videos={[{ ...videos[0], videoUrl: '/video.mp4' }]} selectedIds={[]} disabled={false} onToggle={jest.fn()} />);
  fireEvent.error(container.querySelector('img')!);
  const preview = container.querySelector('video')!;
  expect(preview).toHaveAttribute('preload', 'metadata');
  expect(preview).not.toHaveAttribute('autoplay');
  fireEvent.error(preview);
  expect(container.querySelector('video')).not.toBeInTheDocument();
  expect(screen.getByRole('checkbox', { name: 'Story 0' })).toBeEnabled();
});
