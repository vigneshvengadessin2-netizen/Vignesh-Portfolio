const INK = { src: '/ink-mask-sharp.png', cols: 5, rows: 8, frames: 40, duration: 1750 };
let inkReady = false;
let inkRunning = false;
let inkInit = false;

function initInk(): void {
  if (inkInit || typeof window === 'undefined') return;
  inkInit = true;
  const style = document.createElement('style');
  style.id = 'ink-theme-style';
  style.textContent = `
html.theme-ink::view-transition-old(root),
html.theme-ink::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
html.theme-ink::view-transition-old(root) { z-index: 1; }
html.theme-ink::view-transition-new(root) {
  z-index: 2;
  -webkit-mask-image: url('${INK.src}'); mask-image: url('${INK.src}');
  -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat;
  -webkit-mask-size: ${INK.cols * 100}% ${INK.rows * 100}%;
  mask-size: ${INK.cols * 100}% ${INK.rows * 100}%;
  -webkit-mask-position: 0% 0%; mask-position: 0% 0%;
}
html.theme-ink *:not([data-theme-toggle]):not([data-theme-toggle] *),
html.theme-ink *::before, html.theme-ink *::after { transition: none !important; }
`;
  document.head.appendChild(style);
  const img = new Image();
  img.onload = () => {
    inkReady = true;
    console.info('[ink] mask loaded');
  };
  img.onerror = () =>
    console.error(
      '[ink] could not load ' +
        INK.src +
        ' - copy ink-mask.png into the public folder and restart the dev server'
    );
  img.src = INK.src;
}

function inkKeyframes(): Keyframe[] {
  const kf: Keyframe[] = [];
  for (let i = 0; i < INK.frames; i++) {
    const c = i % INK.cols;
    const r = Math.floor(i / INK.cols);
    const pos = `${(c / (INK.cols - 1)) * 100}% ${(r / (INK.rows - 1)) * 100}%`;
    kf.push({
      maskPosition: pos,
      webkitMaskPosition: pos,
      offset: i / INK.frames,
      easing: 'step-end',
    } as Keyframe);
  }
  const last = kf[kf.length - 1] as Record<string, unknown>;
  kf.push({
    maskPosition: last.maskPosition as string,
    webkitMaskPosition: last.webkitMaskPosition as string,
    offset: 1,
  } as Keyframe);
  return kf;
}

export function switchTheme(apply: () => void): void {
  initInk();
  if (inkRunning) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 767px)').matches;
  const docAny = document as any;
  const supported = typeof docAny.startViewTransition === 'function';

  // Mobile (<768px): smooth lightweight color crossfade (no stretched widescreen ink sprite covering content)
  if (isMobile) {
    const root = document.documentElement;
    if (!reduce) {
      root.classList.add('theme-mobile-fade');
      window.setTimeout(() => root.classList.remove('theme-mobile-fade'), 320);
    }
    apply();
    return;
  }

  if (!supported || reduce || !inkReady) {
    console.warn(
      '[ink] skipped. supported=' +
        supported +
        ' reducedMotion=' +
        reduce +
        ' maskReady=' +
        inkReady
    );
    apply();
    return;
  }
  inkRunning = true;
  const root = document.documentElement;
  root.classList.add('theme-ink');
  let vt: any;
  try {
    vt = docAny.startViewTransition(() => {
      apply();
    });
  } catch (e) {
    console.warn('[ink] startViewTransition failed', e);
    root.classList.remove('theme-ink');
    inkRunning = false;
    apply();
    return;
  }
  vt.ready
    .then(() => {
      (root as any).animate(inkKeyframes(), {
        duration: INK.duration,
        fill: 'forwards',
        pseudoElement: '::view-transition-new(root)',
      });
      console.info('[ink] running');
    })
    .catch((e: unknown) => console.warn('[ink] transition skipped', e));
  vt.finished
    .catch(() => {})
    .finally(() => {
      root.classList.remove('theme-ink');
      inkRunning = false;
    });
}

if (typeof window !== 'undefined') initInk();
