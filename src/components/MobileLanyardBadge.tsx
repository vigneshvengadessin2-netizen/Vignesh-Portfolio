import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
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
import { PORTFOLIO } from '../config/portfolio';

interface MobileLanyardBadgeProps {
  prefersReducedMotion: boolean;
  isDark: boolean;
}

const MAX_YAW_RAD = THREE.MathUtils.degToRad(25);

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
    ctx.font = '600 13px "Figtree", system-ui, sans-serif';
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
  texture.repeat.set(1, 1.8);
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
    ctx.font = '600 30px "Figtree", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('ID', 82, 92);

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
    ctx.font = `700 ${frontNameSize}px "Figtree", system-ui, sans-serif`;
    while (ctx.measureText(PORTFOLIO.name).width > 640 && frontNameSize > 34) {
      frontNameSize -= 2;
      ctx.font = `700 ${frontNameSize}px "Figtree", system-ui, sans-serif`;
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(PORTFOLIO.name, 82, 1214);

    ctx.fillStyle = '#6E6E73';
    ctx.font = '500 34px "Figtree", system-ui, sans-serif';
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
    ctx.font = '600 28px "Figtree", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('ID', 82, 92);

    ctx.fillStyle = '#0A0A0A';
    let backNameSize = 70;
    ctx.font = `700 ${backNameSize}px "Figtree", system-ui, sans-serif`;
    while (ctx.measureText(PORTFOLIO.name).width > canvas.width - 164 && backNameSize > 36) {
      backNameSize -= 2;
      ctx.font = `700 ${backNameSize}px "Figtree", system-ui, sans-serif`;
    }
    ctx.textAlign = 'left';
    ctx.fillText(PORTFOLIO.name, 82, 196);

    ctx.fillStyle = '#6E6E73';
    ctx.font = '500 32px "Figtree", system-ui, sans-serif';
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
      ctx.font = '600 22px "Figtree", system-ui, sans-serif';
      ctx.fillText(item.label, 82, y);

      let fontSize = 36;
      ctx.font = `600 ${fontSize}px "Figtree", system-ui, sans-serif`;
      while (ctx.measureText(item.value).width > maxTextWidth && fontSize > 22) {
        fontSize -= 2;
        ctx.font = `600 ${fontSize}px "Figtree", system-ui, sans-serif`;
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
      ctx.font = '500 26px "Figtree", system-ui, sans-serif';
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

const MobileLanyardScene: React.FC<MobileLanyardBadgeProps> = ({
  prefersReducedMotion,
  isDark,
}) => {
  const { gl, camera, raycaster, size } = useThree();
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  // Mobile proportions so full strap + clasp + card + shadow fill stage cleanly without clipping
  const anchorY = 2.24;
  const segLen = 0.25;
  const restRopeLen = segLen * 4; // 1.00
  const springRestLen = segLen * 0.88;
  const springStiffness = 115;
  const springDamping = 5.5;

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
  const draggingRef = useRef(false);
  const activePointerNdc = useRef(new THREE.Vector2(0, 0));

  const dragMeta = useRef<{ x: number; y: number; time: number } | null>(null);
  const emailDownInfo = useRef<{ x: number; y: number; time: number } | null>(null);

  const dragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const rayTarget = useMemo(() => new THREE.Vector3(), []);
  const vec3Temp = useMemo(() => new THREE.Vector3(), []);
  const quatTemp = useMemo(() => new THREE.Quaternion(), []);
  const ringQuatTemp = useMemo(() => new THREE.Quaternion(), []);
  const eulerTemp = useMemo(() => new THREE.Euler(0, 0, 0, 'YXZ'), []);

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

  // Subtle initial swing on load unless reduced motion
  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = window.setTimeout(() => {
      if (cardRef.current) {
        cardRef.current.applyImpulse({ x: 0.2, y: -0.02, z: 0.1 }, true);
        cardRef.current.applyTorqueImpulse({ x: 0, y: 0.035, z: 0 }, true);
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  // Fit camera distance dynamically so full strap + clasp + card + shadow fit cleanly on 320x568, 400x616, and 430x932
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const minHalfHForHeight = 2.08;
    const minHalfHForWidth = 1.25 / Math.max(aspect, 0.45);
    const halfH = Math.max(minHalfHForHeight, minHalfHForWidth);
    const targetZ = halfH / Math.tan(THREE.MathUtils.degToRad(10));
    camera.position.set(0, 0.22, targetZ);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  // Native touch handlers on canvas so touching ONLY the card blocks page scroll and drags cleanly
  useEffect(() => {
    const canvas = gl.domElement;

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      activePointerNdc.current.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
    };

    const hitsCard = (clientX: number, clientY: number) => {
      if (!cardVisualRef.current) return false;
      updateNdc(clientX, clientY);
      raycaster.setFromCamera(activePointerNdc.current, camera);
      const hits = raycaster.intersectObject(cardVisualRef.current, true);
      return hits.length > 0;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      if (!hitsCard(t.clientX, t.clientY)) return;
      // Prevent page vertical scroll ONLY when touching the ID card itself
      if (e.cancelable) e.preventDefault();
      dragMeta.current = { x: t.clientX, y: t.clientY, time: performance.now() };
      draggingRef.current = true;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!draggingRef.current || e.touches.length !== 1) return;
      if (e.cancelable) e.preventDefault();
      const t = e.touches[0];
      updateNdc(t.clientX, t.clientY);
    };

    const endTouch = (e: TouchEvent) => {
      if (!draggingRef.current || !dragMeta.current) return;
      const t = e.changedTouches[0];
      if (t) {
        const dx = t.clientX - dragMeta.current.x;
        const dy = t.clientY - dragMeta.current.y;
        const dist = Math.hypot(dx, dy);
        const dt = performance.now() - dragMeta.current.time;
        if (dist < 10 && dt < 320) {
          setFlipped((prev) => !prev);
        }
      }
      dragMeta.current = null;
      draggingRef.current = false;
    };

    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', endTouch);
    canvas.addEventListener('touchcancel', endTouch);

    return () => {
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', endTouch);
      canvas.removeEventListener('touchcancel', endTouch);
    };
  }, [gl, camera, raycaster]);

  // Global mouse/pen pointer up
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current || e.pointerType === 'touch') return;
      const rect = gl.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      activePointerNdc.current.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !dragMeta.current) return;
      const dx = e.clientX - dragMeta.current.x;
      const dy = e.clientY - dragMeta.current.y;
      const dist = Math.hypot(dx, dy);
      const dt = performance.now() - dragMeta.current.time;
      if (dist < 8 && dt < 300) {
        setFlipped((prev) => !prev);
      }
      dragMeta.current = null;
      draggingRef.current = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [gl]);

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

  useFrame((state) => {
    if (!cardRef.current || !fixedRef.current) return;

    const cPos = cardRef.current.translation();
    const cRot = cardRef.current.rotation();
    const angVel = cardRef.current.angvel();
    const linVel = cardRef.current.linvel();

    quatTemp.set(cRot.x, cRot.y, cRot.z, cRot.w);
    eulerTemp.setFromQuaternion(quatTemp, 'YXZ');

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

    const restoringTorqueY = 18 * (0 - yaw) - 4 * angVel.y;
    cardRef.current.applyTorqueImpulse({ x: 0, y: restoringTorqueY * 0.016, z: 0 }, true);

    if (draggingRef.current) {
      state.raycaster.setFromCamera(activePointerNdc.current, state.camera);
      if (state.raycaster.ray.intersectPlane(dragPlane, rayTarget)) {
        const restCardDist = restRopeLen + 1.46;
        const maxStretchExcess = restRopeLen * 0.14;

        const dx = rayTarget.x;
        const dy = rayTarget.y - anchorY;
        const rawDist = Math.hypot(dx, dy);

        let targetX = THREE.MathUtils.clamp(rayTarget.x, -1.0, 1.0);
        let targetY = THREE.MathUtils.clamp(rayTarget.y, -1.1, 0.35);

        if (rawDist > restCardDist && rawDist > 0.001) {
          const excess = rawDist - restCardDist;
          const softExcess = maxStretchExcess * Math.tanh(excess / maxStretchExcess);
          const scale = (restCardDist + softExcess) / rawDist;
          targetX = THREE.MathUtils.clamp(dx * scale, -1.0, 1.0);
          targetY = THREE.MathUtils.clamp(anchorY + dy * scale, -1.1, 0.35);
        }

        const vx = THREE.MathUtils.clamp((targetX - cPos.x) * 7.0, -11, 11);
        const vy = THREE.MathUtils.clamp((targetY - cPos.y) * 7.0, -11, 11);
        const vz = THREE.MathUtils.clamp((0.2 - cPos.z) * 7.5, -5, 5);

        cardRef.current.setLinvel({ x: vx, y: vy, z: vz }, true);

        const targetDragYaw = THREE.MathUtils.clamp(vx * 0.03, -0.32, 0.32);
        const dragTorqueY = (targetDragYaw - yaw) * 0.38;
        const dragPitchX = THREE.MathUtils.clamp(-vy * 0.015, -0.16, 0.16);
        cardRef.current.applyTorqueImpulse({ x: dragPitchX, y: dragTorqueY, z: 0 }, true);
      }
    } else if (
      Math.hypot(linVel.x, linVel.y, linVel.z) < 0.012 &&
      Math.hypot(angVel.x, angVel.y, angVel.z) < 0.012 &&
      Math.abs(yaw) < 0.006
    ) {
      cardRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      cardRef.current.setAngvel({ x: 0, y: 0, z: 0 }, true);
    }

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
      strapTexture.repeat.y = Math.max(1.3, (curveLen / restRopeLen) * 1.8);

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

      const depthScale = 1 + Math.max(0, cPos.z) * 0.18;
      if (shadowMeshRef.current) {
        shadowMeshRef.current.position.set(cPos.x + 0.14, cPos.y - 0.16, -0.55);
        shadowMeshRef.current.rotation.z = eulerTemp.z * 0.65;
        shadowMeshRef.current.scale.set(depthScale, depthScale, 1);
      }
      if (shadowGlowRef.current) {
        shadowGlowRef.current.position.set(cPos.x + 0.08, cPos.y - 0.08, -0.58);
        shadowGlowRef.current.rotation.z = eulerTemp.z * 0.65;
        shadowGlowRef.current.scale.set(depthScale, depthScale, 1);
      }
    }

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

  const handleCardPointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (e.pointerType === 'touch') return;
    const rect = gl.domElement.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      activePointerNdc.current.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
    }
    dragMeta.current = { x: e.clientX, y: e.clientY, time: performance.now() };
    draggingRef.current = true;
  };

  const linearDamp = prefersReducedMotion ? 5 : 1.5;
  const angularDamp = prefersReducedMotion ? 7 : 2.1;
  const ringY = anchorY - restRopeLen - 0.08;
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

      <mesh ref={shadowMeshRef} position={[0.14, cardY - 0.16, -0.55]}>
        <planeGeometry args={[2.55, 3.35]} />
        <meshBasicMaterial map={shadowTexture} transparent depthWrite={false} opacity={0.9} />
      </mesh>

      <mesh ref={shadowGlowRef} position={[0.08, cardY - 0.08, -0.58]}>
        <planeGeometry args={[3.15, 3.95]} />
        <meshBasicMaterial
          ref={shadowGlowMatRef}
          map={shadowGlowTexture}
          transparent
          depthWrite={false}
          opacity={isDark ? 0.13 : 0}
        />
      </mesh>

      {/* Top anchor */}
      <RigidBody ref={fixedRef} type="kinematicPosition" position={[0, anchorY, 0]} />

      <RigidBody
        ref={j1Ref}
        position={[0, anchorY - segLen, 0]}
        linearDamping={linearDamp}
        angularDamping={angularDamp}
      >
        <BallCollider args={[0.06]} mass={0.22} />
      </RigidBody>

      <RigidBody
        ref={j2Ref}
        position={[0, anchorY - segLen * 2, 0]}
        linearDamping={linearDamp}
        angularDamping={angularDamp}
      >
        <BallCollider args={[0.06]} mass={0.22} />
      </RigidBody>

      <RigidBody
        ref={j3Ref}
        position={[0, anchorY - segLen * 3, 0]}
        linearDamping={linearDamp}
        angularDamping={angularDamp}
      >
        <BallCollider args={[0.06]} mass={0.22} />
      </RigidBody>

      <RigidBody
        ref={j4Ref}
        position={[0, anchorY - segLen * 4, 0]}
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
        position={[0, ringY, 0]}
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
        position={[0, claspY, 0]}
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
        position={[0, cardY, 0]}
        linearDamping={linearDamp}
        angularDamping={angularDamp}
        colliders={false}
      >
        <CuboidCollider args={[0.8, 1.125, 0.03]} mass={0.65} />

        <group ref={cardVisualRef} onPointerDown={handleCardPointerDown}>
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

          <mesh ref={arrowButtonFrontRef} position={[0.52, -0.84, 0.026]}>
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
                if (Math.hypot(dx, dy) < 10 && dt < 350) {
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
          >
            <circleGeometry args={[0.095, 32]} />
            <meshStandardMaterial map={arrowTexture} roughness={0.35} metalness={0.05} />
          </mesh>
        </group>
      </RigidBody>
    </>
  );
};

export const MobileLanyardBadge: React.FC<MobileLanyardBadgeProps> = ({
  prefersReducedMotion,
  isDark,
}) => {
  return (
    <div
      className="relative flex-1 w-full self-stretch select-none"
      data-mobile-lanyard=""
    >
      <Canvas
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        dpr={[1, 2]}
        camera={{ position: [0, 0.22, 11.8], fov: 20 }}
        style={{ background: 'transparent', width: '100%', height: '100%', touchAction: 'pan-y' }}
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
          <MobileLanyardScene
            prefersReducedMotion={prefersReducedMotion}
            isDark={isDark}
          />
        </Physics>
      </Canvas>
    </div>
  );
};

export default MobileLanyardBadge;
