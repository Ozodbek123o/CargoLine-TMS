import React, { useEffect, useRef } from 'react';
import { useTMS } from '../../context/TMSContext';

interface VideoEarthBackgroundProps {
  variant?: 'global' | 'hero';
  className?: string;
}

export const VideoEarthBackground: React.FC<VideoEarthBackgroundProps> = ({
  variant = 'global',
  className = '',
}) => {
  const { activeVideoUrl, settings } = useTMS();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const updatePlayback = () => {
      if (settings.animations && !document.hidden) {
        vid.play().catch(() => {
          // Ignore autoplay restriction errors
        });
      } else {
        vid.pause();
      }
    };

    updatePlayback();
    document.addEventListener('visibilitychange', updatePlayback);
    return () => document.removeEventListener('visibilitychange', updatePlayback);
  }, [settings.animations, activeVideoUrl]);

  return (
    <video
      ref={videoRef}
      key={activeVideoUrl}
      src={activeVideoUrl}
      autoPlay={settings.animations}
      loop
      muted
      playsInline
      preload="metadata"
      aria-hidden="true"
      className={`pointer-events-none h-full w-full object-cover ${
        variant === 'hero' ? 'object-center scale-105' : 'object-center'
      } ${className}`}
    />
  );
};
