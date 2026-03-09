import React, { useRef, useEffect } from 'react';

interface UseDisableTabFocusProps {
  isFocusedRef: React.MutableRefObject<boolean>;
}

export function useDisableTabFocus({ isFocusedRef }: UseDisableTabFocusProps) {
  const elementRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        event.preventDefault();
        if (isFocusedRef.current) {
          // Optionally focus a specific element when tabbing away
          const nextFocusableElement = elementRef.current?.nextElementSibling as HTMLElement;
          if (nextFocusableElement) {
            nextFocusableElement.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFocusedRef]);

  return elementRef;
}
