import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { VIDEO_ASSETS } from '../data/assets';

interface VideoHeroProps {
  onStartPreset: (presetId: string) => void;
}

const CHAPTER_DURATION_MS = 8000;

export function VideoHero({ onStartPreset }: VideoHeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [videoReadyMap, setVideoReadyMap] = useState<Record<string, boolean>>({});
  const [videoErrorMap, setVideoErrorMap] = useState<Record<string, boolean>>({});
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  const activeChapter = VIDEO_ASSETS[activeIndex];

  const selectChapter = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % VIDEO_ASSETS.length);
    }, CHAPTER_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeIndex]);

  useEffect(() => {
    VIDEO_ASSETS.forEach((chapter, idx) => {
      const el = videoRefs.current[chapter.id];
      if (!el || !chapter.videoUrl || videoErrorMap[chapter.id]) return;
      el.muted = isMuted;
      if (idx === activeIndex && isPlaying) {
        el.play().catch(() => {
          setVideoErrorMap((prev) => ({ ...prev, [chapter.id]: true }));
        });
      } else {
        el.pause();
      }
    });
  }, [activeIndex, isPlaying, isMuted, videoErrorMap]);

  return (
    <section
      id="top"
      aria-label="Gujarat aerial chapters"
      className="relative w-full h-[100svh] min-h-[640px] max-h-[1040px] bg-[#14171F] text-white overflow-hidden"
    >
      {/* Crossfading 5-chapter video + cinema still layers */}
      {VIDEO_ASSETS.map((chapter, idx) => {
        const isActive = idx === activeIndex;
        const canRenderVideo =
          Boolean(chapter.videoUrl) && !videoErrorMap[chapter.id];
        const showVideo = canRenderVideo && videoReadyMap[chapter.id];

        return (
          <div
            key={chapter.id}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              isActive ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none z-0'
            }`}
          >
            {/* High-resolution cinema still fallback with gentle Ken Burns motion */}
            <img
              src={chapter.posterUrl}
              alt={chapter.title}
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover object-center ${
                isActive && isPlaying && !showVideo ? 'animate-ken-burns' : ''
              }`}
            />

            {/* Optional live drone MP4 stream dropped in via VIDEO_ASSETS */}
            {canRenderVideo && (
              <video
                ref={(node) => {
                  videoRefs.current[chapter.id] = node;
                }}
                src={chapter.videoUrl}
                poster={chapter.posterUrl}
                autoPlay
                muted={isMuted}
                loop
                playsInline
                preload="auto"
                onCanPlay={() =>
                  setVideoReadyMap((prev) => ({ ...prev, [chapter.id]: true }))
                }
                onError={() =>
                  setVideoErrorMap((prev) => ({ ...prev, [chapter.id]: true }))
                }
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                  showVideo ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
          </div>
        );
      })}

      {/* Dark legibility scrim specified for cinema contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10 bg-gradient-to-b from-black/60 via-black/20 to-black/75 pointer-events-none"
      />

      {/* Editorial hero foreground */}
      <div className="relative z-20 h-full max-w-[1440px] mx-auto px-5 sm:px-8 xl:px-14 flex flex-col justify-end pb-24 md:pb-12 pt-28">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3 text-[12px] font-mono tracking-[0.06em] text-white/85 tabular-nums mb-4">
            <span>{activeChapter.index} / 05</span>
            <span aria-hidden="true">·</span>
            <span>{activeChapter.region}</span>
            <span aria-hidden="true">·</span>
            <span>{activeChapter.coords}</span>
          </div>

          <h1 className="font-display font-medium text-[clamp(3rem,6vw,5rem)] leading-[1.02] tracking-[-0.03em] text-white mb-5">
            {activeChapter.title}
          </h1>

          <p className="text-[16px] sm:text-[18px] leading-[1.6] text-white/88 max-w-[54ch] mb-8">
            {activeChapter.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onStartPreset(activeChapter.targetPresetId)}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 text-[14px] font-semibold bg-[#C84B31] hover:bg-[#A63A23] text-white transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              <span>{activeChapter.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'Pause hero chapters' : 'Play hero chapters'}
                className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-black/35 hover:bg-black/55 border border-white/25 text-white transition-colors cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Play className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted ? 'Unmute video audio' : 'Mute video audio'}
                className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-black/35 hover:bg-black/55 border border-white/25 text-white transition-colors cursor-pointer"
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Minimal numbered 01–05 chapter rail */}
        <div
          role="tablist"
          aria-label="Hero destination chapters"
          className="mt-10 md:mt-14 pt-5 border-t border-white/20 grid grid-cols-5 gap-3 sm:gap-6"
        >
          {VIDEO_ASSETS.map((chapter, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={chapter.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => selectChapter(idx)}
                className="group text-left cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/80 rounded-sm"
              >
                <div className="h-[2px] w-full bg-white/25 mb-2.5 overflow-hidden">
                  {isActive ? (
                    <div
                      key={`${chapter.id}-${activeIndex}-${isPlaying}`}
                      className={`h-full w-full bg-white ${
                        isPlaying ? 'animate-hero-progress' : 'scale-x-100'
                      }`}
                    />
                  ) : (
                    <div className="h-full w-0 bg-white/60 transition-all group-hover:w-1/3" />
                  )}
                </div>
                <div
                  className={`flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2 transition-opacity ${
                    isActive ? 'opacity-100' : 'opacity-60 group-hover:opacity-90'
                  }`}
                >
                  <span className="font-mono text-[11px] tabular-nums">
                    {chapter.index}
                  </span>
                  <span className="text-[11px] sm:text-[13px] font-medium whitespace-nowrap">
                    <span className="sm:hidden">
                      {['Rann', 'Gir', 'UNESCO', 'Coast', 'Valley'][idx]}
                    </span>
                    <span className="hidden sm:inline">{chapter.label}</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
