import type React from 'react';

export const EMAIL_ADDRESS = 'vigneche@gmail.com';
export const EMAIL_MAILTO = 'mailto:vigneche@gmail.com?subject=Hello%20Vignesh';
export const EMAIL_GMAIL_COMPOSE =
  'https://mail.google.com/mail/?view=cm&fs=1&to=vigneche@gmail.com&su=Hello%20Vignesh';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/vignesh-vengadessin-b94486359/';

export function handleEmailClick(e: React.MouseEvent<HTMLAnchorElement>): void {
  if (typeof window === 'undefined') return;
  const isTouch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  if (!isTouch) {
    e.preventDefault();
    window.open(EMAIL_GMAIL_COMPOSE, '_blank', 'noopener,noreferrer');
  }
}
