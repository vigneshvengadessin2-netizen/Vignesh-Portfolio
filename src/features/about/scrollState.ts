export const scrollState = {
  target: 0,
};

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Critically damped spring (Unity-style SmoothDamp) with delta & maxSpeed clamping.
 */
export function smoothDamp(
  current: number,
  target: number,
  velocityRef: { value: number },
  smoothTime: number,
  maxSpeed: number,
  deltaTime: number
): number {
  const dt = Math.min(Math.max(deltaTime, 0.0001), 0.05);
  const st = Math.max(0.0001, smoothTime);
  const omega = 2 / st;

  const x = omega * dt;
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);

  let change = current - target;
  const originalTo = target;

  const maxChange = maxSpeed * st;
  change = Math.max(-maxChange, Math.min(maxChange, change));
  const adjustedTarget = current - change;

  const temp = (velocityRef.value + omega * change) * dt;
  velocityRef.value = (velocityRef.value - omega * temp) * exp;
  let output = adjustedTarget + (change + temp) * exp;

  if (originalTo - current > 0 === output > originalTo) {
    output = originalTo;
    velocityRef.value = (output - originalTo) / dt;
  }

  return output;
}

export function computeInitialScrollProgress(): number {
  if (typeof window === 'undefined') return 0;
  if (window.location.hash === '#about') return 1;
  const hero = document.getElementById('hero');
  if (hero) {
    const h = hero.offsetHeight || window.innerHeight;
    return Math.min(1, Math.max(0, window.scrollY / Math.max(h, 1)));
  }
  return Math.min(1, Math.max(0, window.scrollY / Math.max(window.innerHeight, 1)));
}
