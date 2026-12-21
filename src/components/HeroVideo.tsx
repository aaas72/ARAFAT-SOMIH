'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { VideoMedia } from '@/lib/types';

/** Video only on screens ≥768px, without reduced motion or data saver; phones keep the image. */
const query = '(min-width: 768px) and (prefers-reduced-motion: no-preference)';
function subscribe(onChange: () => void) {
  const list = matchMedia(query);
  list.addEventListener('change', onChange);
  return () => list.removeEventListener('change', onChange);
}
function canPlay() {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  return matchMedia(query).matches && !saveData;
}

interface Props {
  sources: VideoMedia[];
  /** After the first play, repeat from this second (0 = loop the whole video). */
  loopFrom: number;
  className?: string;
}

export default function HeroVideo({ sources, loopFrom, className = '' }: Props) {
  const enabled = useSyncExternalStore(subscribe, canPlay, () => false);
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  // Pause while the hero is off screen.
  useEffect(() => {
    const video = ref.current;
    if (!enabled || !video) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => undefined);
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [enabled]);

  if (!enabled || sources.length === 0) return null;

  return (
    <video
      ref={ref}
      autoPlay
      muted
      playsInline
      preload="auto"
      loop={loopFrom <= 0}
      aria-hidden
      tabIndex={-1}
      onPlaying={() => setPlaying(true)}
      onEnded={(e) => {
        const video = e.currentTarget;
        video.currentTime = loopFrom;
        video.play().catch(() => undefined);
      }}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${playing ? 'opacity-100' : 'opacity-0'} ${className}`}
    >
      {sources.map((source) => (
        <source key={source.src} src={source.src} type={source.type} />
      ))}
    </video>
  );
}
