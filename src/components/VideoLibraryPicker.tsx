import React from 'react';
import { Checkbox } from '@mui/material';
import { Video } from '../store/apiSlice';
import MediaThumbnail from './MediaThumbnail';
import ScrollFade from './ScrollFade';

export default function VideoLibraryPicker({ videos, selectedIds, disabled, onToggle }: {
  videos: Video[];
  selectedIds: string[];
  disabled: boolean;
  onToggle: (video: Video, checked: boolean) => void;
}) {
  return <div className="gd-video-picker">
    <div className="gd-video-picker-heading"><span>Saved videos</span><span role="status">{selectedIds.length} of 20 selected</span></div>
    <ScrollFade className="gd-bulk-videos" contentClassName="gd-video-picker-list" label="Saved videos">
      {videos.map(video => {
        const checked = selectedIds.includes(video.videoId);
        const isDisabled = disabled || (!checked && selectedIds.length >= 20);
        const title = video.title || video.songTitle || 'Untitled video';
        const duration = Number.isFinite(video.duration) && video.duration! > 0 ? `${Math.floor(video.duration! / 60)}:${Math.floor(video.duration! % 60).toString().padStart(2, '0')}` : '';
        return <label key={video.videoId} className={`gd-bulk-video${checked ? ' is-selected' : ''}${isDisabled ? ' is-disabled' : ''}`}>
          <MediaThumbnail thumbnailUrl={video.socialThumbnailUrl || video.thumbnailUrl} videoUrl={video.videoUrl} />
          <span className="gd-video-picker-copy"><strong title={title}>{title}</strong><span>{duration ? `${duration} · ` : ''}Ready to publish</span></span>
          <Checkbox inputProps={{ 'aria-label': title }} disabled={isDisabled} checked={checked} onChange={event => onToggle(video, event.target.checked)} />
        </label>;
      })}
    </ScrollFade>
  </div>;
}
