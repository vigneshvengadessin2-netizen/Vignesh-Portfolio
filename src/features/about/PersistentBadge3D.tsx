import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, ThreeEvent, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, RoundedBox } from '@react-three/drei';
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RapierRigidBody,
  RigidBody,
  useSphericalJoint,
  useSpringJoint,
} from '@react-three/rapier';
import * as THREE from 'three';
import gsap from 'gsap';

import { PORTFOLIO } from '../../config/portfolio';
import { computeInitialScrollProgress, easeInOutCubic, scrollState, smoothDamp } from './scrollState';

interface PersistentBadge3DProps {
  prefersReducedMotion: boolean;
  isDark: boolean;
  eventSource: React.RefObject<HTMLElement>;
}

const MAX_YAW_RAD = THREE.MathUtils.degToRad(25);
const MAX_ANCHOR_STEP = 0.35;

function wrapAngle(rad: number): number {
  let a = (rad + Math.PI) % (Math.PI * 2);
  if (a < 0) a += Math.PI * 2;
  return a - Math.PI;
}

function createStrapTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#141417';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 0; y < canvas.height; y += 4) {
    ctx.fillRect(0, y, canvas.width, 1.5);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let x = 0; x < canvas.width; x += 5) {
    ctx.fillRect(x, 0, 1.5, canvas.height);
  }

  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, 0, 3, canvas.height);
  ctx.fillRect(canvas.width - 3, 0, 3, canvas.height);

  const label = `${PORTFOLIO.shortUpper} • SEO • PORTFOLIO •`;
  const drawLetterSpaced = (text: string, centerX: number) => {
    ctx.save();
    ctx.translate(centerX, canvas.height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.font = '600 13px "Inter Tight", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    const tracking = 2.4;
    let totalW = 0;
    for (let i = 0; i < text.length; i++) {
      totalW += ctx.measureText(text[i]).width + (i < text.length - 1 ? tracking : 0);
    }
    let cursor = -totalW / 2;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      ctx.fillText(ch, cursor, 0);
      cursor += ctx.measureText(ch).width + tracking;
    }
    ctx.restore();
  };

  drawLetterSpaced(label, 40);
  drawLetterSpaced(label, canvas.width - 40);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 2.0);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createArrowButtonTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0A0A0A';
  ctx.beginPath();
  ctx.arc(128, 128, 124, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(86, 170);
  ctx.lineTo(168, 88);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(106, 88);
  ctx.lineTo(168, 88);
  ctx.lineTo(168, 150);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function createSoftShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const layers = [
    { blur: 52, alpha: 0.14, pad: 110 },
    { blur: 28, alpha: 0.12, pad: 125 },
  ];

  layers.forEach(({ blur, alpha, pad }) => {
    ctx.save();
    ctx.filter = `blur(${blur}px)`;
    ctx.fillStyle = `rgba(10, 10, 18, ${alpha})`;
    ctx.beginPath();
    ctx.roundRect(pad, pad, canvas.width - pad * 2, canvas.height - pad * 2, 40);
    ctx.fill();
    ctx.restore();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createLavenderGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.filter = 'blur(60px)';
  ctx.fillStyle = '#B3B2EE';
  ctx.beginPath();
  ctx.roundRect(120, 120, canvas.width - 240, canvas.height - 240, 48);
  ctx.fill();
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createFrontCardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1450;
  const ctx = canvas.getContext('2d')!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const draw = (avatarImg: HTMLImageElement | null) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(0, 0, canvas.width, canvas.height, 74);
    ctx.clip();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#E0E0E6';
    ctx.beginPath();
    ctx.arc(512, 72, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#C8C8D0';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#8E8E93';
    ctx.font = '600 30px "Inter Tight", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('ID', 82, 92);

    ctx.textAlign = 'right';

    const boxX = 82;
    const boxY = 172;
    const boxSize = 860;
    const radius = 54;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxSize, boxSize, radius);
    ctx.clip();

    ctx.fillStyle = '#DCEBFF';
    ctx.fillRect(boxX, boxY, boxSize, boxSize);

    if (avatarImg) {
      const imgAspect = avatarImg.width / avatarImg.height;
      let drawW = boxSize;
      let drawH = boxSize;
      let drawX = boxX;
      let drawY = boxY;

      if (imgAspect > 1) {
        drawW = boxSize * imgAspect;
        drawX = boxX - (drawW - boxSize) / 2;
      } else {
        drawH = boxSize / imgAspect;
        drawY = boxY - (drawH - boxSize) / 2;
      }
      ctx.drawImage(avatarImg, drawX, drawY, drawW, drawH);
    }
    ctx.restore();

    ctx.fillStyle = '#0A0A0A';
    let frontNameSize = 68;
    ctx.font = `700 ${frontNameSize}px "Inter Tight", system-ui, sans-serif`;
    while (ctx.measureText(PORTFOLIO.name).width > 640 && frontNameSize > 34) {
      frontNameSize -= 2;
      ctx.font = `700 ${frontNameSize}px "Inter Tight", system-ui, sans-serif`;
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(PORTFOLIO.name, 82, 1214);

    ctx.fillStyle = '#6E6E73';
    ctx.font = '500 34px "Inter Tight", system-ui, sans-serif';
    ctx.fillText(`${PORTFOLIO.role} · ${PORTFOLIO.city}`, 82, 1278);

    ctx.restore();
    texture.needsUpdate = true;
  };

  draw(null);

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = '/avatar.png';
  img.onload = () => draw(img);

  return texture;
}

function createBackCardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1450;
  const ctx = canvas.getContext('2d')!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const draw = (qrImg: HTMLImageElement | null) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(0, 0, canvas.width, canvas.height, 74);
    ctx.clip();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#E0E0E6';
    ctx.beginPath();
    ctx.arc(512, 72, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#C8C8D0';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#8E8E93';
    ctx.font = '600 28px "Inter Tight", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('ID', 82, 92);

    ctx.textAlign = 'right';

    ctx.fillStyle = '#0A0A0A';
    let backNameSize = 70;
    ctx.font = `700 ${backNameSize}px "Inter Tight", system-ui, sans-serif`;
    while (ctx.measureText(PORTFOLIO.name).width > canvas.width - 164 && backNameSize > 36) {
      backNameSize -= 2;
      ctx.font = `700 ${backNameSize}px "Inter Tight", system-ui, sans-serif`;
    }
    ctx.textAlign = 'left';
    ctx.fillText(PORTFOLIO.name, 82, 196);

    ctx.fillStyle = '#6E6E73';
    ctx.font = '500 32px "Inter Tight", system-ui, sans-serif';
    ctx.fillText(`${PORTFOLIO.role} · ${PORTFOLIO.city}`, 82, 286);

    const lines = [
      { label: 'ROLE', value: PORTFOLIO.role },
      { label: 'EMAIL', value: PORTFOLIO.email },
    ];

    const maxTextWidth = canvas.width - 164;

    lines.forEach((item, index) => {
      const y = 460 + index * 200;
      ctx.fillStyle = '#EBEBF0';
      ctx.fillRect(82, y - 36, maxTextWidth, 2);

      ctx.fillStyle = '#8E8E93';
      ctx.font = '600 22px "Inter Tight", system-ui, sans-serif';
      ctx.fillText(item.label, 82, y);

      let fontSize = 36;
      ctx.font = `600 ${fontSize}px "Inter Tight", system-ui, sans-serif`;
      while (ctx.measureText(item.value).width > maxTextWidth && fontSize > 22) {
        fontSize -= 2;
        ctx.font = `600 ${fontSize}px "Inter Tight", system-ui, sans-serif`;
      }

      ctx.fillStyle = '#0A0A0A';
      ctx.fillText(item.value, 82, y + 38);
    });

    if (qrImg) {
      const qrSize = 260;
      const qrX = 82;
      const qrY = 1090;
      ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

      ctx.fillStyle = '#8E8E93';
      ctx.font = '500 26px "Inter Tight", system-ui, sans-serif';
      ctx.fillText('Scan to connect', qrX + qrSize + 36, qrY + 115);
    }

    ctx.restore();
    texture.needsUpdate = true;
  };

  draw(null);

  const qrImg = new Image();
  qrImg.onload = () => draw(qrImg);
  qrImg.src = '/images/id-qr.png';

  return texture;
}

interface PersistentLanyardSceneProps {
  prefersReducedMotion: boolean;
  isDark: boolean;
  initialP: number;
}

const PersistentLanyardScene: React.FC<PersistentLanyardSceneProps> = ({
  prefersReducedMotion,
  isDark,
  initialP,
}) => {
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  const isMobileInitial = typeof window !== 'undefined' ? window.innerWidth < 1024 : false;

  const computeAnchorTarget = (pVal: number, widthPx: number, heightPx: number) => {
    const mobile = widthPx < 1024;
    const zDist = mobile ? 18.5 : 15.0;
    const halfH = zDist * Math.tan(THREE.MathUtils.degToRad(10));
    const halfW = halfH * (widthPx / Math.max(heightPx, 1));

    const heroX = mobile ? 0 : (0.58 - 0.5) * 2 * halfW;
    const aboutTargetRatio = widthPx < 1280 ? 0.77 : 0.76;
    const aboutX = mobile ? 0 : (aboutTargetRatio - 0.5) * 2 * halfW;
    const easedP = easeInOutCubic(pVal);
    const x = THREE.MathUtils.lerp(heroX, aboutX, easedP);

    const baseAnchorY = mobile ? 3.55 : 3.0;
    const lift = prefersReducedMotion ? 0 : Math.sin(Math.PI * pVal) * (0.07 * 2 * halfH);
    const y = baseAnchorY + lift;

    return { x, y, mobile, halfH, halfW, widthPx };
  };

  const initialAnchor = computeAnchorTarget(
    initialP,
    typeof window !== 'undefined' ? window.innerWidth : 1440,
    typeof window !== 'undefined' ? window.innerHeight : 900
  );

  const anchorX0 = initialAnchor.x;
  const anchorY0 = initialAnchor.y;
  const segLen = isMobileInitial ? 0.31 : 0.3;
  const restRopeLen = segLen * 4;
  const springRestLen = segLen * 0.88;
  const springStiffness = 110;
  const springDamping = 5.5;

  const pRef = useRef(initialP);
  const pVelRef = useRef({ value: 0 });
  const anchorPosRef = useRef(new THREE.Vector3(anchorX0, anchorY0, 0));

  const fixedRef = useRef<RapierRigidBody>(null);
  const j1Ref = useRef<RapierRigidBody>(null);
  const j2Ref = useRef<RapierRigidBody>(null);
  const j3Ref = useRef<RapierRigidBody>(null);
  const j4Ref = useRef<RapierRigidBody>(null);
  const ringRef = useRef<RapierRigidBody>(null);
  const claspRef = useRef<RapierRigidBody>(null);
  const cardRef = useRef<RapierRigidBody>(null);

  const cardVisualRef = useRef<THREE.Group>(null);
  const arrowButtonFrontRef = useRef<THREE.Mesh>(null);
  const arrowButtonBackRef = useRef<THREE.Mesh>(null);
  const strapMeshRef = useRef<THREE.Mesh>(null);
  const strapMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const loopMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const shadowMeshRef = useRef<THREE.Mesh>(null);
  const shadowGlowRef = useRef<THREE.Mesh>(null);
  const shadowGlowMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);

  const [flipped, setFlipped] = useState(false);
  const [hoveredCard, setHoveredCard] = useState(false);
  const [hoveredButton, setHoveredButton] = useState(false);
  const [hoveredEmail, setHoveredEmail] = useState(false);
  const [dragging, setDragging] = useState(false);

  const pointerDownInfo = useRef<{ x: number; y: number; time: number; isTouch: boolean } | null>(
    null
  );
  const emailDownInfo = useRef<{ x: number; y: number; time: number } | null>(null);
  const lastHoverImpulseAt = useRef<number>(0);

  const dragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const rayTarget = useMemo(() => new THREE.Vector3(), []);
  const vec3Temp = useMemo(() => new THREE.Vector3(), []);
  const quatTemp = useMemo(() => new THREE.Quaternion(), []);
  const ringQuatTemp = useMemo(() => new THREE.Quaternion(), []);
  const eulerTemp = useMemo(() => new THREE.Euler(0, 0, 0, 'YXZ'), []);

  // Articulated chain: 4 spring rope segments -> ringRef -> claspRef -> cardRef
  useSpringJoint(fixedRef, j1Ref, [[0, 0, 0], [0, 0, 0], springRestLen, springStiffness, springDamping]);
  useSpringJoint(j1Ref, j2Ref, [[0, 0, 0], [0, 0, 0], springRestLen, springStiffness, springDamping]);
  useSpringJoint(j2Ref, j3Ref, [[0, 0, 0], [0, 0, 0], springRestLen, springStiffness, springDamping]);
  useSpringJoint(j3Ref, j4Ref, [[0, 0, 0], [0, 0, 0], springRestLen, springStiffness, springDamping]);
  useSphericalJoint(j4Ref, ringRef, [[0, 0, 0], [0, 0.08, 0]]);
  useSphericalJoint(ringRef, claspRef, [[0, -0.09, 0], [0, 0.17, 0]]);
  useSphericalJoint(claspRef, cardRef, [[0, -0.17, 0], [0, 1.01, 0]]);

  const strapGeometry = useMemo(() => new THREE.PlaneGeometry(0.35, 1, 1, 36), []);

  const dRingGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector3(-0.088, 0.06, 0),
      new THREE.Vector3(0.088, 0.06, 0),
      new THREE.Vector3(0.102, 0.0, 0),
      new THREE.Vector3(0.068, -0.075, 0),
      new THREE.Vector3(0.0, -0.092, 0),
      new THREE.Vector3(-0.068, -0.075, 0),
      new THREE.Vector3(-0.102, 0.0, 0),
    ];
    const dCurve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.25);
    return new THREE.TubeGeometry(dCurve, 40, 0.012, 12, true);
  }, []);

  const clawHookGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector3(0, 0.03, 0),
      new THREE.Vector3(-0.022, -0.03, 0),
      new THREE.Vector3(-0.03, -0.095, 0),
      new THREE.Vector3(0.0, -0.135, 0),
      new THREE.Vector3(0.032, -0.105, 0),
      new THREE.Vector3(0.024, -0.055, 0),
    ];
    const cCurve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35);
    return new THREE.TubeGeometry(cCurve, 28, 0.011, 10, false);
  }, []);

  const strapTexture = useMemo(() => createStrapTexture(), []);
  const frontTexture = useMemo(() => createFrontCardTexture(), []);
  const backTexture = useMemo(() => createBackCardTexture(), []);
  const arrowTexture = useMemo(() => createArrowButtonTexture(), []);
  const shadowTexture = useMemo(() => createSoftShadowTexture(), []);
  const shadowGlowTexture = useMemo(() => createLavenderGlowTexture(), []);

  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
      ]),
    []
  );

  useEffect(() => {
    return () => {
      strapGeometry.dispose();
      dRingGeometry.dispose();
      clawHookGeometry.dispose();
      strapTexture.dispose();
      frontTexture.dispose();
      backTexture.dispose();
      arrowTexture.dispose();
      shadowTexture.dispose();
      shadowGlowTexture.dispose();
    };
  }, [
    strapGeometry,
    dRingGeometry,
    clawHookGeometry,
    strapTexture,
    frontTexture,
    backTexture,
    arrowTexture,
    shadowTexture,
    shadowGlowTexture,
  ]);

  // Skip drop-in impulse if page loaded already scrolled or reduced motion
  useEffect(() => {
    if (prefersReducedMotion || initialP > 0.02) return;
    const timer = window.setTimeout(() => {
      if (cardRef.current) {
        cardRef.current.applyImpulse({ x: 0.32, y: -0.03, z: 0.16 }, true);
        cardRef.current.applyTorqueImpulse({ x: 0, y: 0.05, z: 0 }, true);
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion, initialP]);

  useEffect(() => {
    if (dragging) {
      document.body.style.cursor = 'grabbing';
      document.body.style.userSelect = 'none';
    } else if (hoveredButton || hoveredEmail) {
      document.body.style.cursor = 'pointer';
      document.body.style.userSelect = '';
    } else if (hoveredCard) {
      document.body.style.cursor = 'grab';
      document.body.style.userSelect = '';
    } else {
      document.body.style.cursor = 'auto';
      document.body.style.userSelect = '';
    }
    return () => {
      document.body.style.cursor = 'auto';
      document.body.style.userSelect = '';
    };
  }, [dragging, hoveredCard, hoveredButton, hoveredEmail]);

  useEffect(() => {
    const handlePointerUp = (e: PointerEvent) => {
      if (!pointerDownInfo.current) return;
      const dx = e.clientX - pointerDownInfo.current.x;
      const dy = e.clientY - pointerDownInfo.current.y;
      const dist = Math.hypot(dx, dy);
      const dt = performance.now() - pointerDownInfo.current.time;

      if (pointerDownInfo.current.isTouch) {
        // Touch: tap flips, vertical swipe scrolls natively (never drags)
        if (dist < 10 && dt < 320) {
          setFlipped((prev) => !prev);
        }
      } else if (dist < 5 && dt < 250) {
        setFlipped((prev) => !prev);
      } else {
        setFlipped(false);
      }
      pointerDownInfo.current = null;
      setDragging(false);
    };
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  useEffect(() => {
    if (!cardVisualRef.current) return;
    const targetY = flipped ? Math.PI : 0;
    if (prefersReducedMotion) {
      cardVisualRef.current.rotation.y = targetY;
      return;
    }
    gsap.to(cardVisualRef.current.rotation, {
      y: targetY,
      duration: 0.7,
      ease: 'back.out(1.4)',
    });
  }, [flipped, prefersReducedMotion]);

  useEffect(() => {
    const targetScale = hoveredButton ? 1.18 : 1;
    [arrowButtonFrontRef.current, arrowButtonBackRef.current].forEach((btn) => {
      if (!btn) return;
      if (prefersReducedMotion) {
        btn.scale.set(targetScale, targetScale, 1);
      } else {
        gsap.to(btn.scale, {
          x: targetScale,
          y: targetScale,
          duration: 0.24,
          ease: 'power2.out',
        });
      }
    });
  }, [hoveredButton, prefersReducedMotion]);

  useFrame((state, rawDelta) => {
    if (!cardRef.current || !fixedRef.current) return;

    const dt = Math.min(rawDelta, 0.05);

    // 1. Critically damped spring smoothing of scroll progress p
    const smoothTime = prefersReducedMotion ? 0.14 : 0.3;
    const maxSpeed = prefersReducedMotion ? 4.0 : 2.0;
    pRef.current = smoothDamp(
      pRef.current,
      scrollState.target,
      pVelRef.current,
      smoothTime,
      maxSpeed,
      dt
    );
    const p = pRef.current;

    // 2. Compute anchor target every frame from current viewport size
    const { x: targetAX, y: targetAY, mobile, halfH, widthPx } = computeAnchorTarget(
      p,
      state.size.width,
      state.size.height
    );

    // Adjust camera Z smoothly if viewport crosses mobile/desktop threshold
    const targetCamZ = mobile ? 18.5 : 15.0;
    if (Math.abs(state.camera.position.z - targetCamZ) > 0.01) {
      state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetCamZ, 0.15);
      state.camera.updateProjectionMatrix();
    }

    // Clamp anchor movement to <= 0.35 world units per frame
    const dAX = targetAX - anchorPosRef.current.x;
    const dAY = targetAY - anchorPosRef.current.y;
    const stepLen = Math.hypot(dAX, dAY);
    if (stepLen > MAX_ANCHOR_STEP) {
      const ratio = MAX_ANCHOR_STEP / stepLen;
      anchorPosRef.current.x += dAX * ratio;
      anchorPosRef.current.y += dAY * ratio;
    } else {
      anchorPosRef.current.x = targetAX;
      anchorPosRef.current.y = targetAY;
    }

    fixedRef.current.setNextKinematicTranslation({
      x: anchorPosRef.current.x,
      y: anchorPosRef.current.y,
      z: 0,
    });

    // Scale card larger in About (1.32x on >=1280px, 1.18x on 1024-1279px laptops so it stays clear of copy) while keeping top hole pinned to clasp
    if (cardVisualRef.current) {
      const aboutScaleMax = widthPx < 1280 ? 1.18 : 1.32;
      const targetCardScale = mobile
        ? THREE.MathUtils.lerp(1.0, 0.92, easeInOutCubic(p))
        : THREE.MathUtils.lerp(1.0, aboutScaleMax, easeInOutCubic(p));
      const s = THREE.MathUtils.lerp(cardVisualRef.current.scale.x, targetCardScale, 0.15);
      cardVisualRef.current.scale.set(s, s, s);
      cardVisualRef.current.position.y = 1.01 * (1 - s);
    }

    const cPos = cardRef.current.translation();
    const cRot = cardRef.current.rotation();
    const angVel = cardRef.current.angvel();
    const linVel = cardRef.current.linvel();

    quatTemp.set(cRot.x, cRot.y, cRot.z, cRot.w);
    eulerTemp.setFromQuaternion(quatTemp, 'YXZ');

    // Clamp yaw to +/-25 deg
    let yaw = wrapAngle(eulerTemp.y);
    if (Math.abs(yaw) > MAX_YAW_RAD) {
      yaw = THREE.MathUtils.clamp(yaw, -MAX_YAW_RAD, MAX_YAW_RAD);
      eulerTemp.y = yaw;
      quatTemp.setFromEuler(eulerTemp);
      cardRef.current.setRotation(
        { x: quatTemp.x, y: quatTemp.y, z: quatTemp.z, w: quatTemp.w },
        true
      );
      cardRef.current.setAngvel({ x: angVel.x, y: angVel.y * 0.25, z: angVel.z }, true);
    }

    // Restoring Y-axis torque toward 0
    const restoringTorqueY = 18 * (0 - yaw) - 4 * angVel.y;
    cardRef.current.applyTorqueImpulse({ x: 0, y: restoringTorqueY * 0.016, z: 0 }, true);

    // Soft spring pointer drag (mouse/pen only)
    if (dragging) {
      state.raycaster.setFromCamera(state.pointer, state.camera);
      if (state.raycaster.ray.intersectPlane(dragPlane, rayTarget)) {
        const restCardDist = restRopeLen + 1.46;
        const maxStretchExcess = restRopeLen * 0.12;
        const maxViewportPull = halfH * 2 * 0.6;

        const dx = rayTarget.x - anchorPosRef.current.x;
        const dy = rayTarget.y - anchorPosRef.current.y;
        const rawDist = Math.hypot(dx, dy);

        let targetX = rayTarget.x;
        let targetY = rayTarget.y;

        if (rawDist > restCardDist && rawDist > 0.001) {
          const excess = rawDist - restCardDist;
          const softExcess = maxStretchExcess * Math.tanh(excess / maxStretchExcess);
          const resistedDist = Math.min(restCardDist + softExcess, maxViewportPull);
          const scale = resistedDist / rawDist;
          targetX = anchorPosRef.current.x + dx * scale;
          targetY = anchorPosRef.current.y + dy * scale;
        }

        const vx = THREE.MathUtils.clamp((targetX - cPos.x) * 7.5, -14, 14);
        const vy = THREE.MathUtils.clamp((targetY - cPos.y) * 7.5, -14, 14);
        const vz = THREE.MathUtils.clamp((0.24 - cPos.z) * 8.0, -6, 6);

        cardRef.current.setLinvel({ x: vx, y: vy, z: vz }, true);

        const targetDragYaw = THREE.MathUtils.clamp(vx * 0.032, -0.35, 0.35);
        const dragTorqueY = (targetDragYaw - yaw) * 0.4;
        const dragPitchX = THREE.MathUtils.clamp(-vy * 0.016, -0.18, 0.18);
        cardRef.current.applyTorqueImpulse({ x: dragPitchX, y: dragTorqueY, z: 0 }, true);
      }
    } else if (
      Math.abs(pVelRef.current.value) < 0.002 &&
      Math.hypot(linVel.x, linVel.y, linVel.z) < 0.012 &&
      Math.hypot(angVel.x, angVel.y, angVel.z) < 0.012 &&
      Math.abs(yaw) < 0.006
    ) {
      // Snap micro-jitter to zero when settled
      cardRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      cardRef.current.setAngvel({ x: 0, y: 0, z: 0 }, true);
    }

    // Update strap ribbon & shadows
    if (
      j1Ref.current &&
      j2Ref.current &&
      j3Ref.current &&
      j4Ref.current &&
      ringRef.current &&
      strapMeshRef.current
    ) {
      const p0 = fixedRef.current.translation();
      const p1 = j1Ref.current.translation();
      const p2 = j2Ref.current.translation();
      const p3 = j3Ref.current.translation();
      const p4 = j4Ref.current.translation();
      const rPos = ringRef.current.translation();
      const rRot = ringRef.current.rotation();

      ringQuatTemp.set(rRot.x, rRot.y, rRot.z, rRot.w);
      vec3Temp.set(0, 0.075, 0).applyQuaternion(ringQuatTemp);

      curve.points[0].set(p0.x, p0.y, p0.z);
      curve.points[1].set(p1.x, p1.y, p1.z);
      curve.points[2].set(p2.x, p2.y, p2.z);
      curve.points[3].set(p3.x, p3.y, p3.z);
      curve.points[4].set(p4.x, p4.y, p4.z);
      curve.points[5].set(rPos.x + vec3Temp.x, rPos.y + vec3Temp.y, rPos.z + vec3Temp.z);

      const curveLen = curve.getLength();
      strapTexture.repeat.y = Math.max(1.5, (curveLen / restRopeLen) * 2.0);

      const posAttr = strapMeshRef.current.geometry.attributes.position;
      const segments = 36;
      const halfWidth = 0.175;

      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const pt = curve.getPoint(t);
        const tangent = curve.getTangent(t).normalize();

        const twist = yaw * Math.pow(t, 1.2);
        const cosT = Math.cos(twist);
        const sinT = Math.sin(twist);

        const xySide = new THREE.Vector3(tangent.y, -tangent.x, 0);
        if (xySide.lengthSq() < 0.0001) xySide.set(1, 0, 0);
        xySide.normalize();

        const zOrtho = new THREE.Vector3().crossVectors(tangent, xySide).normalize();
        const side = xySide
          .multiplyScalar(cosT)
          .addScaledVector(zOrtho, sinT)
          .normalize()
          .multiplyScalar(halfWidth);

        const leftIdx = i * 2;
        const rightIdx = i * 2 + 1;
        posAttr.setXYZ(leftIdx, pt.x - side.x, pt.y - side.y, pt.z - side.z);
        posAttr.setXYZ(rightIdx, pt.x + side.x, pt.y + side.y, pt.z + side.z);
      }
      posAttr.needsUpdate = true;
      strapMeshRef.current.geometry.computeVertexNormals();

      const cardScale = cardVisualRef.current ? cardVisualRef.current.scale.x : 1;
      const depthScale = (1 + Math.max(0, cPos.z) * 0.18) * cardScale;
      const shadowYOffset = 0.18 + 1.01 * (cardScale - 1) * 0.65;
      if (shadowMeshRef.current) {
        shadowMeshRef.current.position.set(cPos.x + 0.16, cPos.y - shadowYOffset, -0.55);
        shadowMeshRef.current.rotation.z = eulerTemp.z * 0.65;
        shadowMeshRef.current.scale.set(depthScale, depthScale, 1);
      }
      if (shadowGlowRef.current) {
        shadowGlowRef.current.position.set(cPos.x + 0.08, cPos.y - shadowYOffset + 0.1, -0.58);
        shadowGlowRef.current.rotation.z = eulerTemp.z * 0.65;
        shadowGlowRef.current.scale.set(depthScale, depthScale, 1);
      }
    }

    // Theme lerping
    const darkTarget = isDarkRef.current ? 1 : 0;
    const lerpAmt = 0.08;

    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = THREE.MathUtils.lerp(
        ambientLightRef.current.intensity,
        darkTarget ? 0.86 : 1.15,
        lerpAmt
      );
    }
    if (keyLightRef.current) {
      keyLightRef.current.intensity = THREE.MathUtils.lerp(
        keyLightRef.current.intensity,
        darkTarget ? 0.84 : 1.1,
        lerpAmt
      );
    }
    if (rimLightRef.current) {
      rimLightRef.current.intensity = THREE.MathUtils.lerp(
        rimLightRef.current.intensity,
        darkTarget ? 0.14 : 0,
        lerpAmt
      );
    }
    if ('environmentIntensity' in state.scene) {
      state.scene.environmentIntensity = THREE.MathUtils.lerp(
        state.scene.environmentIntensity,
        darkTarget ? 0.75 : 1.0,
        lerpAmt
      );
    }
    if (strapMatRef.current) {
      strapMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        strapMatRef.current.emissiveIntensity,
        darkTarget ? 0.75 : 0,
        lerpAmt
      );
    }
    if (loopMatRef.current) {
      loopMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        loopMatRef.current.emissiveIntensity,
        darkTarget ? 0.75 : 0,
        lerpAmt
      );
    }
    if (shadowGlowMatRef.current) {
      shadowGlowMatRef.current.opacity = THREE.MathUtils.lerp(
        shadowGlowMatRef.current.opacity,
        darkTarget ? 0.13 : 0,
        lerpAmt
      );
    }
  });

  const handleCardPointerEnter = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHoveredCard(true);
    if (!prefersReducedMotion && !dragging && cardRef.current && e.pointerType !== 'touch') {
      const now = performance.now();
      if (now - lastHoverImpulseAt.current > 450) {
        lastHoverImpulseAt.current = now;
        cardRef.current.applyImpulse({ x: 0.04, y: 0.02, z: 0.36 }, true);
      }
    }
  };

  const handleCardPointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const isTouch = e.pointerType === 'touch';
    pointerDownInfo.current = { x: e.clientX, y: e.clientY, time: performance.now(), isTouch };
    if (!isTouch) {
      try {
        (e.target as HTMLElement | null)?.setPointerCapture?.(e.pointerId);
      } catch {
        // Ignore
      }
      setDragging(true);
    }
  };

  const linearDamp = prefersReducedMotion ? 4 : 1.4;
  const angularDamp = prefersReducedMotion ? 6 : 2;
  const ringY = anchorY0 - restRopeLen - 0.08;
  const claspY = ringY - 0.23;
  const cardY = claspY - 1.15;

  return (
    <>
      <ambientLight ref={ambientLightRef} intensity={isDark ? 0.86 : 1.15} />
      <directionalLight ref={keyLightRef} position={[4, 6, 8]} intensity={isDark ? 0.84 : 1.1} />
      <directionalLight position={[-4, -2, 6]} intensity={0.4} color="#D8D7FA" />
      <directionalLight
        ref={rimLightRef}
        position={[-3.5, 2, -3.5]}
        intensity={isDark ? 0.14 : 0}
        color="#B3B2EE"
      />

      <mesh ref={shadowMeshRef} position={[anchorX0 + 0.16, cardY - 0.18, -0.55]}>
        <planeGeometry args={[2.55, 3.35]} />
        <meshBasicMaterial map={shadowTexture} transparent depthWrite={false} opacity={0.9} />
      </mesh>

      <mesh ref={shadowGlowRef} position={[anchorX0 + 0.08, cardY - 0.08, -0.58]}>
        <planeGeometry args={[3.15, 3.95]} />
        <meshBasicMaterial
          ref={shadowGlowMatRef}
          map={shadowGlowTexture}
          transparent
          depthWrite={false}
          opacity={isDark ? 0.13 : 0}
        />
      </mesh>

      {/* Kinematic anchor above top edge */}
      <RigidBody ref={fixedRef} type="kinematicPosition" position={[anchorX0, anchorY0, 0]} />

      <RigidBody
        ref={j1Ref}
        position={[anchorX0, anchorY0 - segLen, 0]}
        linearDamping={linearDamp}
        angularDamping={angularDamp}
      >
        <BallCollider args={[0.06]} mass={0.22} />
      </RigidBody>

      <RigidBody
        ref={j2Ref}
        position={[anchorX0, anchorY0 - segLen * 2, 0]}
        linearDamping={linearDamp}
        angularDamping={angularDamp}
      >
        <BallCollider args={[0.06]} mass={0.22} />
      </RigidBody>

      <RigidBody
        ref={j3Ref}
        position={[anchorX0, anchorY0 - segLen * 3, 0]}
        linearDamping={linearDamp}
        angularDamping={angularDamp}
      >
        <BallCollider args={[0.06]} mass={0.22} />
      </RigidBody>

      <RigidBody
        ref={j4Ref}
        position={[anchorX0, anchorY0 - segLen * 4, 0]}
        linearDamping={linearDamp}
        angularDamping={angularDamp}
      >
        <BallCollider args={[0.06]} mass={0.22} />
      </RigidBody>

      <mesh ref={strapMeshRef} geometry={strapGeometry} frustumCulled={false}>
        <meshStandardMaterial
          ref={strapMatRef}
          map={strapTexture}
          emissive="#23232B"
          emissiveIntensity={isDark ? 0.75 : 0}
          roughness={0.9}
          metalness={0.04}
          side={THREE.DoubleSide}
        />
      </mesh>

      <RigidBody
        ref={ringRef}
        position={[anchorX0, ringY, 0]}
        linearDamping={linearDamp + 0.6}
        angularDamping={angularDamp + 1}
        colliders={false}
      >
        <BallCollider args={[0.045]} mass={0.09} />
        <group position={[0, 0.135, 0]}>
          <mesh scale={[1, 1, 0.22]}>
            <capsuleGeometry args={[0.175, 0.08, 8, 16]} />
            <meshStandardMaterial
              ref={loopMatRef}
              color="#141417"
              emissive="#23232B"
              emissiveIntensity={isDark ? 0.75 : 0}
              roughness={0.9}
              metalness={0.04}
            />
          </mesh>
          <mesh position={[0, 0.025, 0.04]}>
            <boxGeometry args={[0.25, 0.009, 0.004]} />
            <meshStandardMaterial color="#52525E" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.025, -0.04]}>
            <boxGeometry args={[0.25, 0.009, 0.004]} />
            <meshStandardMaterial color="#52525E" roughness={0.75} />
          </mesh>
        </group>
        <mesh geometry={dRingGeometry}>
          <meshStandardMaterial color="#D8DAE0" metalness={1} roughness={0.2} />
        </mesh>
      </RigidBody>

      <RigidBody
        ref={claspRef}
        position={[anchorX0, claspY, 0]}
        linearDamping={linearDamp + 0.6}
        angularDamping={angularDamp + 1}
        colliders={false}
      >
        <BallCollider args={[0.045]} mass={0.08} />
        <group>
          <mesh position={[0, 0.115, 0]}>
            <torusGeometry args={[0.024, 0.008, 12, 24]} />
            <meshStandardMaterial color="#D8DAE0" metalness={1} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.072, 0]}>
            <cylinderGeometry args={[0.015, 0.02, 0.052, 16]} />
            <meshStandardMaterial color="#D2D4DC" metalness={1} roughness={0.2} />
          </mesh>
          <mesh geometry={clawHookGeometry}>
            <meshStandardMaterial color="#D8DAE0" metalness={1} roughness={0.2} />
          </mesh>
          <mesh position={[0.028, -0.028, 0]} rotation={[0, 0, -0.45]}>
            <capsuleGeometry args={[0.007, 0.032, 6, 10]} />
            <meshStandardMaterial color="#C8CAD2" metalness={1} roughness={0.2} />
          </mesh>
        </group>
      </RigidBody>

      <RigidBody
        ref={cardRef}
        position={[anchorX0, cardY, 0]}
        linearDamping={linearDamp}
        angularDamping={angularDamp}
        colliders={false}
      >
        <CuboidCollider args={[0.8, 1.125, 0.03]} mass={0.65} />

        <group
          ref={cardVisualRef}
          onPointerEnter={handleCardPointerEnter}
          onPointerLeave={() => {
            setHoveredCard(false);
            setHoveredButton(false);
          }}
          onPointerDown={handleCardPointerDown}
        >
          <RoundedBox args={[1.6, 2.25, 0.04]} radius={0.12} smoothness={8} castShadow receiveShadow>
            <meshPhysicalMaterial
              color="#FBFBFD"
              clearcoat={1}
              clearcoatRoughness={0.15}
              roughness={0.35}
              metalness={0.02}
            />
          </RoundedBox>

          <mesh position={[0, 1.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.036, 0.036, 0.044, 24]} />
            <meshStandardMaterial color="#DCDCE2" roughness={0.6} metalness={0.1} />
          </mesh>

          <mesh position={[0, 0, 0.021]}>
            <planeGeometry args={[1.56, 2.21]} />
            <meshPhysicalMaterial
              map={frontTexture}
              transparent
              alphaTest={0.01}
              clearcoat={0.75}
              clearcoatRoughness={0.18}
              roughness={0.35}
              metalness={0.02}
            />
          </mesh>

          <mesh
            ref={arrowButtonFrontRef}
            position={[0.52, -0.84, 0.026]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredButton(true);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setHoveredButton(false);
            }}
          >
            <circleGeometry args={[0.105, 32]} />
            <meshStandardMaterial map={arrowTexture} roughness={0.35} metalness={0.05} />
          </mesh>

          <mesh position={[0, 0, -0.021]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.56, 2.21]} />
            <meshPhysicalMaterial
              map={backTexture}
              transparent
              alphaTest={0.01}
              clearcoat={0.75}
              clearcoatRoughness={0.18}
              roughness={0.35}
              metalness={0.02}
            />
          </mesh>

          <mesh
            position={[0, 0.04, -0.032]}
            rotation={[0, Math.PI, 0]}
            onPointerOver={(e) => {
              if (!flipped) return;
              e.stopPropagation();
              setHoveredEmail(true);
            }}
            onPointerOut={(e) => {
              if (!flipped) return;
              e.stopPropagation();
              setHoveredEmail(false);
            }}
            onPointerDown={(e) => {
              if (!flipped) return;
              e.stopPropagation();
              emailDownInfo.current = { x: e.clientX, y: e.clientY, time: performance.now() };
            }}
            onPointerUp={(e) => {
              if (!flipped) return;
              e.stopPropagation();
              if (emailDownInfo.current) {
                const dx = e.clientX - emailDownInfo.current.x;
                const dy = e.clientY - emailDownInfo.current.y;
                const dt = performance.now() - emailDownInfo.current.time;
                if (Math.hypot(dx, dy) < 6 && dt < 350) {
                  window.location.href = PORTFOLIO.mailto;
                }
              }
              emailDownInfo.current = null;
            }}
          >
            <planeGeometry args={[1.36, 0.28]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>

          <mesh
            ref={arrowButtonBackRef}
            position={[-0.52, -0.84, -0.026]}
            rotation={[0, Math.PI, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredButton(true);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setHoveredButton(false);
            }}
          >
            <circleGeometry args={[0.095, 32]} />
            <meshStandardMaterial map={arrowTexture} roughness={0.35} metalness={0.05} />
          </mesh>
        </group>
      </RigidBody>
    </>
  );
};

export const PersistentBadge3D: React.FC<PersistentBadge3DProps> = ({
  prefersReducedMotion,
  isDark,
  eventSource,
}) => {
  const initialP = useMemo(() => computeInitialScrollProgress(), []);
  const isMobile = typeof window !== 'undefined' ? window.innerWidth < 1024 : false;
  const rootEventSource =
    typeof document !== 'undefined' ? document.documentElement : (eventSource.current ?? undefined);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollState.target = initialP;
  }, [initialP]);

  // Keep the persistent ID card within Hero + About me; scroll it up with #about's bottom edge
  useEffect(() => {
    let raf = 0;
    const syncClamp = () => {
      raf = 0;
      const wrapper = wrapperRef.current;
      const aboutEl = document.getElementById('about');
      if (!wrapper || !aboutEl) return;
      const offset = Math.min(0, aboutEl.getBoundingClientRect().bottom - window.innerHeight);
      wrapper.style.transform = offset < 0 ? `translate3d(0, ${offset}px, 0)` : '';
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(syncClamp);
    };
    syncClamp();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div ref={wrapperRef} className="pointer-events-none fixed inset-0 z-20 will-change-transform">
      <Canvas
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        dpr={[1, 2]}
        eventSource={rootEventSource}
        eventPrefix="client"
        camera={{ position: [0, 0, isMobile ? 18.5 : 15.0], fov: 20 }}
        style={{ background: 'transparent', pointerEvents: 'none' }}
        onCreated={(state) => {
          state.setEvents({
            compute(event, rootState) {
              rootState.pointer.set(
                (event.clientX / rootState.size.width) * 2 - 1,
                -(event.clientY / rootState.size.height) * 2 + 1
              );
              rootState.raycaster.setFromCamera(rootState.pointer, rootState.camera);
            },
          });
        }}
      >
        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={2.8}
            position={[0, 4, 5]}
            scale={[7, 2.5, 1]}
            color="#FFFFFF"
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            position={[-5, 1, 4]}
            scale={[3.5, 5, 1]}
            color="#ECEBFF"
          />
          <Lightformer
            form="rect"
            intensity={1.4}
            position={[5, -1, 4]}
            scale={[3.5, 5, 1]}
            color="#FFFFFF"
          />
        </Environment>

        <Physics gravity={[0, -9.81, 0]} timeStep={1 / 60} interpolate>
          <PersistentLanyardScene
            prefersReducedMotion={prefersReducedMotion}
            isDark={isDark}
            initialP={initialP}
          />
        </Physics>
      </Canvas>
    </div>
  );
};

export default PersistentBadge3D;
