import React, { useEffect, useState } from 'react';

export const CrtOverlay: React.FC = () => {
  const [enabled, setEnabled] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      try {
        const saved = window.localStorage.getItem('flipgame_crt_enabled');
        if (saved !== null) {
          setEnabled(saved === 'true');
        }
      } catch {
        // Safe catch
      }
    }

    const handleToggle = (e: CustomEvent<{ enabled: boolean }>) => {
      setEnabled(e.detail.enabled);
    };

    window.addEventListener('flipgame_crt_toggle' as unknown as keyof WindowEventMap, handleToggle as EventListener);
    return () => {
      window.removeEventListener('flipgame_crt_toggle' as unknown as keyof WindowEventMap, handleToggle as EventListener);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      data-testid="crt-overlay"
      className="crt-overlay crt-flicker-active pointer-events-none"
      aria-hidden="true"
    />
  );
};

export const toggleCrtEffect = (enable?: boolean): boolean => {
  let current = true;
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    try {
      current = window.localStorage.getItem('flipgame_crt_enabled') !== 'false';
    } catch {
      current = true;
    }
  }
  const next = enable !== undefined ? enable : !current;
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    try {
      window.localStorage.setItem('flipgame_crt_enabled', String(next));
    } catch {
      // Safe catch
    }
  }
  window.dispatchEvent(new CustomEvent('flipgame_crt_toggle', { detail: { enabled: next } }));
  return next;
};
