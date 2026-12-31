import React, { useEffect, useRef, useState } from 'react';
import VideocamOutlinedIcon from '@mui/icons-material/VideocamOutlined';

/** Use saved artwork first. Only request a video frame when its row approaches view. */
export default function MediaThumbnail({ thumbnailUrl, videoUrl }: { thumbnailUrl?: string; videoUrl?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  useEffect(() => { setImageFailed(false); setVideoFailed(false); }, [thumbnailUrl, videoUrl]);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === 'undefined') { setVisible(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: '80px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <span ref={ref} className="gd-video-thumbnail" aria-hidden="true">
    <VideocamOutlinedIcon />
    {thumbnailUrl && !imageFailed ? <img src={thumbnailUrl} alt="" loading="lazy" decoding="async" onError={() => setImageFailed(true)} />
      : visible && videoUrl && !videoFailed ? <video src={videoUrl} muted playsInline preload="metadata" tabIndex={-1}
        onLoadedMetadata={event => { const video = event.currentTarget; if (Number.isFinite(video.duration) && video.duration > 0) video.currentTime = Math.min(0.1, video.duration / 2); }}
        onError={() => setVideoFailed(true)} /> : null}
  </span>;
}
