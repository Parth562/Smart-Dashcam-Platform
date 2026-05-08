import React, { useEffect, useRef } from 'react';
import videojs from 'video.js';

/**
 * VideoPlayer — imperative Video.js wrapper.
 *
 * Design principle: Video.js is the source of truth for time.
 * React never re-renders the <video> DOM node after mount.
 * Src changes and seeks happen imperatively via playerRef.
 */
export default function VideoPlayer({ src, onTimeUpdate, onEnded, onReady, playerRef }) {
  const containerRef = useRef(null);
  const internalRef = useRef(null);

  // Mount once — initialize Video.js player
  useEffect(() => {
    const player = videojs(containerRef.current, {
      controls: false,
      autoplay: false,
      preload: 'auto',
      fluid: true,
      responsive: true,
      playbackRates: [0.5, 1, 1.5, 2],
    });

    player.on('timeupdate', () => {
      onTimeUpdate && onTimeUpdate(player.currentTime());
    });

    player.on('ended', () => {
      onEnded && onEnded();
    });

    player.on('ready', () => {
      onReady && onReady(player);
    });

    internalRef.current = player;
    if (playerRef) playerRef.current = player;

    return () => {
      if (internalRef.current && !internalRef.current.isDisposed()) {
        internalRef.current.dispose();
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Src change — update player imperatively (never re-mount)
  useEffect(() => {
    const player = internalRef.current;
    if (player && !player.isDisposed() && src) {
      const wasPlaying = !player.paused();
      player.src({ src, type: 'video/mp4' });
      // Player will seek to 0 automatically on src change
      if (wasPlaying) {
        player.one('loadedmetadata', () => player.play());
      }
    }
  }, [src]);

  return (
    <div data-vjs-player className="w-full bg-black rounded-lg overflow-hidden">
      <video
        ref={containerRef}
        className="video-js vjs-big-play-centered vjs-fluid w-full"
      />
    </div>
  );
}
