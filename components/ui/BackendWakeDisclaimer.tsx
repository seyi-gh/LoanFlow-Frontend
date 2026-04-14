'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

const DISPLAY_MS = 6500;
const FADE_MS = 300;

export default function BackendWakeDisclaimer() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setVisible(true);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, DISPLAY_MS);

    const unmountTimer = window.setTimeout(() => {
      setMounted(false);
    }, DISPLAY_MS + FADE_MS);

    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(unmountTimer);
    };
  }, [pathname]);

  if (!mounted) return null;

  return (
    <div
      aria-live="polite"
      className={[
        'fixed bottom-4 left-4 z-50 max-w-sm rounded-lg border border-amber-300',
        'bg-amber-50 px-4 py-3 text-sm text-amber-900 shadow-lg',
        'transition-opacity duration-300',
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none',
      ].join(' ')}
    >
      Si tarda en responder, intenta una vez, espera un momento y vuelve a intentarlo.
    </div>
  );
}
