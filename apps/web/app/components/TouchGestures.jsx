'use client';

import { useRef } from 'react';

const TouchGestures = ({ onPrevChapter, onNextChapter, children }) => {
  const startX = useRef(0);
  const startY = useRef(0);
  const touchStartTime = useRef(0);
  const multiTouch = useRef(false);

  const handleTouchStart = (e) => {
    multiTouch.current = e.touches.length > 1;
    if (multiTouch.current) return;
    startX.current = e.touches[0].clientX;
    startY.current = e.touches[0].clientY;
    touchStartTime.current = Date.now();
  };

  const handleTouchEnd = (e) => {
    // Pinching, or panning a zoomed page, must not change chapter.
    if (multiTouch.current || window.visualViewport?.scale > 1.01) return;

    const endX = e.changedTouches[0].clientX;
    const endY = e.changedTouches[0].clientY;
    const diffX = startX.current - endX;
    const diffY = startY.current - endY;
    const timeDiff = Date.now() - touchStartTime.current;

    // Ignore invalid touches or very long presses (likely text selection or slow scroll)
    if (timeDiff > 500) return;

    // Stricter Swipe Detection:
    // 1. Horizontal distance must be significant (> 50px)
    // 2. Horizontal distance must be significantly larger than vertical distance (1.5x) to avoid triggering on diagonal scrolling
    if (Math.abs(diffX) > 50 && Math.abs(diffX) > Math.abs(diffY) * 1.5) {
      if (diffX > 0) {
        // Swipe Left -> Next Chapter
        onNextChapter && onNextChapter();
      } else {
        // Swipe Right -> Prev Chapter
        onPrevChapter && onPrevChapter();
      }
    }
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="touch-pan-y touch-pinch-zoom"
    >
      {children}
    </div>
  );
};

export default TouchGestures;