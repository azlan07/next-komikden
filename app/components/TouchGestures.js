'use client';

import { useState } from 'react';

/**
 * Touch gestures untuk mobile reading
 * Sesuai dokumentasi CHAPTER_IMAGE_IMPLEMENTATION.md
 */
const TouchGestures = ({ onPrevChapter, onNextChapter, children }) => {
  const [startX, setStartX] = useState(0);
  const [startY, setStartY] = useState(0);
  
  const handleTouchStart = (e) => {
    setStartX(e.touches[0].clientX);
    setStartY(e.touches[0].clientY);
  };
  
  const handleTouchEnd = (e) => {
    const endX = e.changedTouches[0].clientX;
    const endY = e.changedTouches[0].clientY;
    const diffX = startX - endX;
    const diffY = startY - endY;
    
    // Check if horizontal swipe (not vertical scroll)
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
      if (diffX > 0) {
        onNextChapter && onNextChapter(); // Swipe left = next chapter
      } else {
        onPrevChapter && onPrevChapter(); // Swipe right = previous chapter  
      }
    }
  };
  
  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="touch-pan-y"
      style={{ touchAction: 'pan-y' }}
    >
      {children}
    </div>
  );
};

export default TouchGestures;