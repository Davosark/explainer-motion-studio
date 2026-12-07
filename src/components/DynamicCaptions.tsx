import React from 'react';
import type { CaptionWord, ThemePalette } from '../types/schema';

interface DynamicCaptionsProps {
  captions: CaptionWord[];
  currentTimeSec: number;
  palette: ThemePalette;
}

/**
 * Word-by-word karaoke subtitle bar matching the exact look of the reference videos:
 * White rounded pill containing a 3-5 word phrase, with the spoken word highlighted
 * in a rounded accent pill!
 */
export const DynamicCaptions: React.FC<DynamicCaptionsProps> = ({
  captions,
  currentTimeSec,
  palette,
}) => {
  if (!captions || captions.length === 0) {
    return null;
  }

  // Group words into chunks of 4 words
  const chunkSize = 4;
  let activeIndex = captions.findIndex(
    (w) => currentTimeSec >= w.start - 0.04 && currentTimeSec <= w.end + 0.08
  );

  if (activeIndex === -1) {
    // Find nearest upcoming or just-passed word within 0.35s so pill doesn't flicker
    const nearIdx = captions.findIndex(
      (w) => Math.abs(w.start - currentTimeSec) <= 0.35 || (currentTimeSec > w.end && currentTimeSec - w.end <= 0.35)
    );
    if (nearIdx === -1) {
      return null;
    }
    activeIndex = nearIdx;
  }

  const chunkIndex = Math.floor(activeIndex / chunkSize);
  const startIdx = chunkIndex * chunkSize;
  const visibleWords = captions.slice(startIdx, startIdx + chunkSize);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 120,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        padding: '0 42px',
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 10,
          backgroundColor: palette.captionBg,
          padding: '14px 24px',
          borderRadius: 24,
          boxShadow: '0 14px 34px rgba(15, 23, 42, 0.22)',
          maxWidth: '92%',
        }}
      >
        {visibleWords.map((item, idx) => {
          const globalIdx = startIdx + idx;
          const isCurrent =
            globalIdx === activeIndex &&
            currentTimeSec >= item.start - 0.05 &&
            currentTimeSec <= item.end + 0.08;

          return (
            <span
              key={`${globalIdx}-${item.word}`}
              style={{
                fontSize: 34,
                fontWeight: 800,
                lineHeight: 1.25,
                padding: isCurrent ? '4px 14px' : '4px 4px',
                borderRadius: 12,
                backgroundColor: isCurrent ? palette.captionHighlightBg : 'transparent',
                color: isCurrent ? palette.captionHighlightText : palette.captionText,
                transform: isCurrent ? 'scale(1.06)' : 'scale(1)',
                transition: 'transform 80ms ease-out',
              }}
            >
              {item.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
