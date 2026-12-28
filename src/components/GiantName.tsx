import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { PORTFOLIO } from '../config/portfolio';

interface GiantNameProps {
  prefersReducedMotion: boolean;
  isDark: boolean;
}

const LIGHT_FILL = new THREE.Color('#A9A8E0');
const LIGHT_SHADOW = new THREE.Color('#8F8DD0');
const DARK_FILL = new THREE.Color('#B3B2EE');
const DARK_SHADOW = new THREE.Color('#7E7CC8');

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uMouse;
  uniform float uHover;
  uniform float uWarpStrength;
  uniform float uTime;
  uniform float uAspect;
  uniform vec3 uFillColor;
  uniform vec3 uShadowColor;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;

    vec2 diff = uv - uMouse;
    vec2 diffAspect = vec2(diff.x * uAspect, diff.y);
    float dist = length(diffAspect);

    float radius = 0.25;
    float influence = smoothstep(radius, 0.0, dist) * uHover * uWarpStrength;

    float ripple = sin(dist * 18.0 - uTime * 3.4) * 0.018;
    vec2 push = diff * (0.22 + ripple) * influence;

    float waveX = sin(uv.y * 12.0 + uTime * 2.4) * 0.006 * influence;
    float waveY = cos(uv.x * 10.0 - uTime * 2.0) * 0.008 * influence;

    vec2 warpedUv = clamp(uv - push + vec2(waveX, waveY), vec2(0.001), vec2(0.999));
    vec4 base = texture2D(uTexture, warpedUv);
    vec3 baseCol = mix(uShadowColor, uFillColor, base.r);

    if (influence > 0.005) {
      vec2 trailOffset = diff * 0.06 * influence;
      vec2 uvG1 = clamp(warpedUv + trailOffset, vec2(0.001), vec2(0.999));
      vec2 uvG2 = clamp(warpedUv - trailOffset * 0.65, vec2(0.001), vec2(0.999));

      vec4 g1 = texture2D(uTexture, uvG1);
      vec4 g2 = texture2D(uTexture, uvG2);

      float blurAmt = 0.0035 * influence;
      vec4 b1 = texture2D(uTexture, clamp(warpedUv + vec2(blurAmt, 0.0), vec2(0.001), vec2(0.999)));
      vec4 b2 = texture2D(uTexture, clamp(warpedUv - vec2(blurAmt, 0.0), vec2(0.001), vec2(0.999)));
      vec4 b3 = texture2D(uTexture, clamp(warpedUv + vec2(0.0, blurAmt * uAspect), vec2(0.001), vec2(0.999)));
      vec4 b4 = texture2D(uTexture, clamp(warpedUv - vec2(0.0, blurAmt * uAspect), vec2(0.001), vec2(0.999)));

      float softAlpha = base.a * 0.52 + (b1.a + b2.a + b3.a + b4.a) * 0.12;
      float softR = base.r * 0.52 + (b1.r + b2.r + b3.r + b4.r) * 0.12;
      vec3 softCol = mix(uShadowColor, uFillColor, softR);

      float ghostAlpha = (g1.a + g2.a) * 0.5 * 0.24 * influence;
      float finalAlpha = clamp(softAlpha + ghostAlpha * (1.0 - softAlpha), 0.0, 1.0);
      vec3 finalRgb = softAlpha > 0.02 ? softCol : uFillColor;
      gl_FragColor = vec4(finalRgb, finalAlpha);
      return;
    }

    gl_FragColor = vec4(baseCol, base.a);
  }
`;

const LETTERS = PORTFOLIO.name.split('');

export const GiantName: React.FC<GiantNameProps> = ({ prefersReducedMotion, isDark }) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const domLettersRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [syncedFontSizePx, setSyncedFontSizePx] = useState<number | null>(null);
  const warpStrengthRef = useRef({ value: 0 });
  const warpActiveRef = useRef(false);
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  // Measure exact auto-fitted font size so DOM flip-up letters & WebGL texture match 1:1
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const measureCanvas = document.createElement('canvas');
    const ctx = measureCanvas.getContext('2d');

    const computeSize = () => {
      if (!ctx) return;
      const rect = wrapper.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;

      const text = PORTFOLIO.name;
      const measureTight = (size: number) => {
        ctx.font = `600 ${size}px "Unbounded", "Syne", system-ui, sans-serif`;
        const tracking = -0.03 * size;
        let total = 0;
        for (let i = 0; i < text.length; i++) {
          total += ctx.measureText(text[i]).width + (i < text.length - 1 ? tracking : 0);
        }
        return total;
      };

      const probe = 100;
      const probeW = measureTight(probe);
      const maxWidthFont = probe * ((rect.width * 0.94) / Math.max(probeW, 1));
      const maxHeightFont = rect.height / 1.48;
      setSyncedFontSizePx(Math.min(maxWidthFont, maxHeightFont));
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(computeSize);
    }
    computeSize();

    const ro = new ResizeObserver(computeSize);
    ro.observe(wrapper);
    return () => ro.disconnect();
  }, []);

  // t=1.3s beat: 3D flip-up per letter -> smooth 0.3s crossfade to WebGL -> 0.5s warp strength ramp
  useLayoutEffect(() => {
    const domContainer = domLettersRef.current;
    const canvasHost = canvasHostRef.current;
    if (!domContainer) return;

    const letterEls = domContainer.querySelectorAll('.giant-letter');

    if (prefersReducedMotion) {
      warpActiveRef.current = false;
      if (canvasHost) gsap.set(canvasHost, { opacity: 0 });
      gsap.fromTo(domContainer, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out' });
      return;
    }

    const ctx = gsap.context(() => {
      // Set initial states before first paint (only when JS is active)
      gsap.set(letterEls, {
        rotateX: -85,
        y: '70%',
        opacity: 0,
        transformOrigin: '50% 100%',
      });
      if (canvasHost) {
        gsap.set(canvasHost, { opacity: 0 });
      }
      warpStrengthRef.current.value = 0;
      warpActiveRef.current = false;

      const tl = gsap.timeline({ delay: 1.3 });

      // Letters flip up left-to-right
      tl.to(letterEls, {
        rotateX: 0,
        y: '0%',
        opacity: 1,
        duration: 1.0,
        stagger: 0.07,
        ease: 'back.out(1.4)',
      });

      // Smooth 0.3s crossfade to WebGL canvas with identical positions, then 0.5s warp ramp
      if (canvasHost && !webglFailed) {
        tl.to(
          canvasHost,
          { opacity: 1, duration: 0.3, ease: 'power1.inOut' },
          '>-0.05'
        );
        tl.to(
          domContainer,
          { opacity: 0, duration: 0.3, ease: 'power1.inOut' },
          '<'
        );
        tl.call(() => {
          warpActiveRef.current = true;
        });
        tl.to(warpStrengthRef.current, {
          value: 1,
          duration: 0.5,
          ease: 'power2.out',
        });
      }
    }, wrapperRef);

    return () => ctx.revert();
  }, [prefersReducedMotion, webglFailed]);

  // WebGL liquid shader setup
  useEffect(() => {
    if (prefersReducedMotion) return;
    const host = canvasHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let texture: THREE.CanvasTexture | null = null;
    let rafId = 0;
    let disposed = false;

    const targetMouse = new THREE.Vector2(0.5, 0.5);
    const currentMouse = new THREE.Vector2(0.5, 0.5);
    let targetHover = 0;
    let currentHover = 0;

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const textCanvas = document.createElement('canvas');
    const textCtx = textCanvas.getContext('2d');

    const uniforms = {
      uTexture: { value: null as THREE.Texture | null },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uHover: { value: 0 },
      uWarpStrength: { value: 0 },
      uTime: { value: 0 },
      uAspect: { value: 4.0 },
      uFillColor: { value: (isDarkRef.current ? DARK_FILL : LIGHT_FILL).clone() },
      uShadowColor: { value: (isDarkRef.current ? DARK_SHADOW : LIGHT_SHADOW).clone() },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const drawTextTexture = () => {
      if (!textCtx || !renderer || disposed) return;
      const rect = host.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(rect.width * dpr);
      const h = Math.round(rect.height * dpr);

      renderer.setSize(rect.width, rect.height, false);
      uniforms.uAspect.value = rect.width / Math.max(rect.height, 1);

      textCanvas.width = w;
      textCanvas.height = h;
      textCtx.clearRect(0, 0, w, h);

      const text = PORTFOLIO.name;
      const measureTight = (size: number) => {
        textCtx.font = `600 ${size}px "Unbounded", "Syne", system-ui, sans-serif`;
        const tracking = -0.03 * size;
        let total = 0;
        for (let i = 0; i < text.length; i++) {
          total += textCtx.measureText(text[i]).width + (i < text.length - 1 ? tracking : 0);
        }
        return total;
      };

      const probe = 100 * dpr;
      const probeW = measureTight(probe);
      const maxWidthFont = probe * ((w * 0.94) / Math.max(probeW, 1));
      const maxHeightFont = h / 1.48;
      const fontSize = Math.min(maxWidthFont, maxHeightFont);

      const finalWidth = measureTight(fontSize);
      const tracking = -0.03 * fontSize;
      const startX = (w - finalWidth) / 2;
      const yPos = h * 0.80;

      textCtx.textAlign = 'left';
      textCtx.textBaseline = 'alphabetic';

      const drawTrackedText = (offsetX: number, offsetY: number, fill: string) => {
        textCtx.fillStyle = fill;
        let cursorX = startX + offsetX;
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          textCtx.fillText(ch, cursorX, yPos + offsetY);
          cursorX += textCtx.measureText(ch).width + tracking;
        }
      };

      // Draw shadow as #000000 (r=0) and foreground as #FFFFFF (r=1) so theme colors lerp via uniforms without rebuilding texture
      drawTrackedText(2 * dpr, 3 * dpr, '#000000');
      drawTrackedText(0, 0, '#FFFFFF');

      if (texture) texture.dispose();
      texture = new THREE.CanvasTexture(textCanvas);
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.needsUpdate = true;
      uniforms.uTexture.value = texture;
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) drawTextTexture();
      });
    }
    drawTextTexture();

    const resizeObserver = new ResizeObserver(drawTextTexture);
    resizeObserver.observe(host);

    const handlePointerMove = (e: PointerEvent) => {
      if (!warpActiveRef.current) return;
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1.0 - (e.clientY - rect.top) / rect.height;

      if (x >= 0.0 && x <= 1.0 && y >= 0.0 && y <= 1.0) {
        targetMouse.set(x, y);
        targetHover = 1;
      } else {
        targetHover = 0;
      }
    };

    const handlePointerLeave = () => {
      targetHover = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    let isInView = true;
    const clock = new THREE.Clock();
    const renderLoop = () => {
      if (disposed || !renderer || !isInView) {
        rafId = 0;
        return;
      }
      const dt = Math.min(clock.getDelta(), 0.05);

      currentMouse.lerp(targetMouse, 0.12);
      currentHover += (targetHover - currentHover) * 0.08;

      const colorLerp = 1 - Math.exp(-7 * dt);
      uniforms.uFillColor.value.lerp(isDarkRef.current ? DARK_FILL : LIGHT_FILL, colorLerp);
      uniforms.uShadowColor.value.lerp(isDarkRef.current ? DARK_SHADOW : LIGHT_SHADOW, colorLerp);

      uniforms.uMouse.value.copy(currentMouse);
      uniforms.uHover.value = currentHover;
      uniforms.uWarpStrength.value = warpStrengthRef.current.value;
      uniforms.uTime.value += dt;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderLoop);
    };
    rafId = requestAnimationFrame(renderLoop);

    // ABOUT-TRANSITION: pause GiantName WebGL loop while hero is out of view
    const viewObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        isInView = visible;
        if (visible && !rafId && !disposed) {
          clock.getDelta();
          rafId = requestAnimationFrame(renderLoop);
        }
      },
      { threshold: 0.01 }
    );
    if (wrapperRef.current) {
      viewObserver.observe(wrapperRef.current);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      viewObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      geometry.dispose();
      material.dispose();
      if (texture) texture.dispose();
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === host) {
          host.removeChild(renderer.domElement);
        }
      }
    };
  }, [prefersReducedMotion]);

  const showWebgl = !prefersReducedMotion && !webglFailed;

  return (
    <>
      {/* Accessible real DOM heading */}
      <p className="sr-only">{PORTFOLIO.name}</p>

      {/* Mobile (<768px): Two-line centered Figtree Bold name in #7167C9 */}
      <div
        aria-hidden="true"
        className="flex w-full select-none flex-col items-center justify-center px-3 pb-1 pt-1 text-center md:hidden"
      >
        <span
          className="block font-sans font-bold leading-[0.96] tracking-[-0.035em] text-[#7167C9]"
          style={{ fontSize: 'clamp(42px, 13.4vw, 62px)' }}
        >
          Vignesh
        </span>
        <span
          className="block font-sans font-bold leading-[1.02] tracking-[-0.035em] text-[#7167C9]"
          style={{ fontSize: 'clamp(42px, 13.4vw, 62px)' }}
        >
          Vengadessin
        </span>
      </div>

      {/* Desktop/Tablet (>=768px): Unchanged WebGL liquid distortion & 3D flip-up display name */}
      <div
        ref={wrapperRef}
        className="pointer-events-none relative hidden w-full select-none overflow-visible md:block"
        style={{
          height: 'clamp(74px, 11.5vw, 175px)',
          perspective: '800px',
        }}
      >

        {/* DOM flip-up letters (prerendered for no-JS/SEO, flips up at t=1.3s, crossfades to WebGL) */}
        <div
          ref={domLettersRef}
          aria-hidden="true"
          className="absolute inset-0 z-10 flex items-end justify-center font-display font-semibold leading-[1.1] tracking-[-0.03em] text-[var(--accent-lavender)] transition-[color,text-shadow] duration-500"
          style={{
            fontSize: syncedFontSizePx ? `${syncedFontSizePx}px` : 'clamp(2.2rem, 7.2vw, 7.8rem)',
            paddingBottom: '11%',
            textShadow: '2px 3px 0px var(--giant-shadow)',
          }}
        >
          {LETTERS.map((letter, idx) => (
            <span key={idx} className="giant-letter inline-block will-change-transform">
              {letter === ' ' ? '\u00A0' : letter}
            </span>
          ))}
        </div>

        {/* Interactive WebGL liquid distortion canvas */}
        {showWebgl && (
          <div
            ref={canvasHostRef}
            aria-hidden="true"
            className="relative z-10 h-full w-full"
          />
        )}
      </div>
    </>
  );
};
