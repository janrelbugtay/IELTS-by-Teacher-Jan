import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  buildRealisticCharacter3D,
  BuiltRealisticCharacter,
  RealisticCharacterOptions,
  STUDIO_THEMES,
} from '../utils/realisticCharacterBuilder';
import {
  createCustomizedGlbAvatar,
  type GlbAnimState,
  type GlbAvatarController,
} from '../utils/eraverseGlbCharacters';
import type { PetSpeciesId } from '../utils/eraverseQuestsAndLife';
import {
  buildCompanionPet3D,
  type CompanionPetRig,
} from '../utils/eraverseWorldUpgrades';

export interface EraVerseAvatar3DProps extends RealisticCharacterOptions {
  id?: string;
  name?: string;
  fullName?: string;
  cohort?: string;
  bagType?: string;
  previewPet?: PetSpeciesId | null;
  previewPetName?: string;
  size?: number;
  width?: number;
  height?: number;
  interactive?: boolean;
  className?: string;
  showPedestal?: boolean;
  animationMode?: 'idle' | 'walk' | 'wave' | 'ride' | 'tpose';
  cameraFocus?: 'full' | 'face' | 'back';
  autoSpin?: boolean;
  studioTheme?: string;
  onSnapshotReady?: (captureFn: () => string | null) => void;
}

export const EraVerseAvatar3D: React.FC<EraVerseAvatar3DProps> = (props) => {
  const {
    size = 180,
    width,
    height,
    interactive = true,
    className = '',
    showPedestal = true,
    animationMode = 'idle',
    cameraFocus = 'full',
    autoSpin = false,
    studioTheme = 'studio_white',
    onSnapshotReady,
  } = props;

  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const charRef = useRef<BuiltRealisticCharacter | null>(null);
  const glbCharRef = useRef<GlbAvatarController | null>(null);
  const petRigRef = useRef<CompanionPetRig | null>(null);
  const pedestalGroupRef = useRef<THREE.Group | null>(null);

  const animModeRef = useRef(animationMode);
  const camFocusRef = useRef(cameraFocus);
  const autoSpinRef = useRef(autoSpin);
  const targetRotYRef = useRef(0.18);
  const zoomDistanceRef = useRef(4.75);
  const defaultFullBodyZRef = useRef(4.75);
  const isDraggingRef = useRef(false);
  const prevMouseXRef = useRef(0);

  useEffect(() => {
    animModeRef.current = animationMode;
  }, [animationMode]);

  useEffect(() => {
    camFocusRef.current = cameraFocus;
    if (cameraFocus === 'full') {
      zoomDistanceRef.current = defaultFullBodyZRef.current;
      targetRotYRef.current = 0.18;
    } else if (cameraFocus === 'back') {
      zoomDistanceRef.current = defaultFullBodyZRef.current * 0.96;
      targetRotYRef.current = Math.PI - 0.35;
    } else if (cameraFocus === 'face') {
      targetRotYRef.current = 0.12;
    }
  }, [cameraFocus]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  // Initialize Scene, Camera, Lighting & Renderer once per mount/dimensions
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const w = width || (rect.width > 0 ? rect.width : container.clientWidth) || size;
    const h = height || (rect.height > 0 ? rect.height : container.clientHeight) || size;

    // Frame the full character (Y = -0.08 pedestal to Y = +2.35 top of hair/hat) squarely in the center
    const aspect = w > 0 && h > 0 ? w / h : 1;
    const isSmallBadge = w <= 160 || h <= 160;
    const baseDist = isSmallBadge ? 4.85 : 4.75;
    const fullBodyDistance = aspect < 0.82 ? baseDist * Math.min(1.18, 0.85 / Math.max(0.55, aspect)) : baseDist;
    defaultFullBodyZRef.current = fullBodyDistance;
    if (camFocusRef.current === 'full') {
      zoomDistanceRef.current = fullBodyDistance;
    }

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(38, aspect, 0.1, 100);
    camera.position.set(0, 1.12, zoomDistanceRef.current);
    camera.lookAt(0, 1.08, 0);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
    } catch {
      return;
    }

    const gl = renderer.getContext();
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '' : '';
    const isSoftware = /SwiftShader|Software|llvmpipe/i.test(rendererStr);

    renderer.setSize(w, h);
    renderer.setPixelRatio(isSoftware ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftware;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    rendererRef.current = renderer;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 4-Point Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 1.15);
    hemiLight.position.set(0, 10, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.55);
    keyLight.position.set(3.2, 5.5, 4.2);
    if (!isSoftware) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 15;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.85);
    fillLight.position.set(-3.5, 2.8, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.9);
    rimLight.position.set(0, 4.2, -4.0);
    scene.add(rimLight);

    // Pedestal Group
    const pedGroup = new THREE.Group();
    pedestalGroupRef.current = pedGroup;
    scene.add(pedGroup);

    if (onSnapshotReady) {
      onSnapshotReady(() => {
        if (!rendererRef.current || !sceneRef.current || !cameraRef.current) return null;
        rendererRef.current.render(sceneRef.current, cameraRef.current);
        return rendererRef.current.domElement.toDataURL('image/png');
      });
    }

    const updateSize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const rect = container.getBoundingClientRect();
      const nw = width || (rect.width > 0 ? rect.width : container.clientWidth) || size;
      const nh = height || (rect.height > 0 ? rect.height : container.clientHeight) || size;
      if (nw > 0 && nh > 0) {
        const nextAspect = nw / nh;
        cameraRef.current.aspect = nextAspect;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(nw, nh);

        const isSmallBadge = nw <= 160 || nh <= 160;
        const baseDist = isSmallBadge ? 4.85 : 4.75;
        const fullBodyDistance =
          nextAspect < 0.82 ? baseDist * Math.min(1.18, 0.85 / Math.max(0.55, nextAspect)) : baseDist;
        defaultFullBodyZRef.current = fullBodyDistance;
        if (camFocusRef.current === 'full') {
          zoomDistanceRef.current = fullBodyDistance;
        }
      }
    };

    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => updateSize()) : null;
    resizeObserver?.observe(container);
    window.addEventListener('resize', updateSize);

    // Animation Loop
    let frameId = 0;
    const clock = new THREE.Clock();
    let blinkTimer = 0;
    let isBlinking = false;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = clock.getDelta();
      const t = clock.getElapsedTime();

      const built = charRef.current;
      if (built) {
        if (autoSpinRef.current && !isDraggingRef.current) {
          targetRotYRef.current += dt * 0.65;
        }
        built.root.rotation.y += (targetRotYRef.current - built.root.rotation.y) * 0.12;

        // Blinking
        blinkTimer += dt;
        if (!isBlinking && blinkTimer > 3.2 + Math.sin(t) * 1.1) {
          isBlinking = true;
          blinkTimer = 0;
        }
        if (isBlinking) {
          const blinkPhase = Math.sin((blinkTimer / 0.15) * Math.PI);
          built.eyelids.forEach((lid) => {
            lid.visible = true;
            lid.scale.y = 0.05 + Math.max(0, blinkPhase) * 0.98;
          });
          if (blinkTimer >= 0.15) {
            isBlinking = false;
            blinkTimer = 0;
            built.eyelids.forEach((lid) => {
              lid.scale.y = 0.05;
              lid.visible = false;
            });
          }
        }

        // Pose / Animation Modes
        const mode = animModeRef.current;
        const {
          hipsGroup,
          torsoGroup,
          headGroup,
          leftArmGroup,
          rightArmGroup,
          leftLegGroup,
          rightLegGroup,
          hairSwayGroup,
          wheelMeshes,
        } = built;

        leftArmGroup.rotation.set(0, 0, 0);
        rightArmGroup.rotation.set(0, 0, 0);
        leftLegGroup.rotation.set(0, 0, 0);
        rightLegGroup.rotation.set(0, 0, 0);
        torsoGroup.rotation.set(0, 0, 0);
        headGroup.rotation.set(0, 0, 0);
        hipsGroup.rotation.set(0, 0, 0);
        if (hairSwayGroup) hairSwayGroup.rotation.set(0, 0, 0);

        if (mode === 'idle') {
          hipsGroup.position.y = 0.98 + Math.sin(t * 2.1) * 0.015;
          hipsGroup.rotation.z = Math.sin(t * 1.05) * 0.012;
          torsoGroup.rotation.x = Math.sin(t * 2.1) * 0.022;
          headGroup.rotation.y = Math.sin(t * 0.85) * 0.08;
          headGroup.rotation.z = Math.cos(t * 1.1) * 0.03;
          leftArmGroup.rotation.z = -0.10 - Math.sin(t * 2.1) * 0.028;
          rightArmGroup.rotation.z = 0.10 + Math.sin(t * 2.1) * 0.028;
          leftArmGroup.rotation.x = Math.cos(t * 1.6) * 0.045;
          rightArmGroup.rotation.x = -Math.cos(t * 1.6) * 0.045;
          if (hairSwayGroup) {
            hairSwayGroup.rotation.x = Math.sin(t * 2.1 - 0.6) * 0.024;
            hairSwayGroup.rotation.z = Math.cos(t * 1.1) * 0.018;
          }
        } else if (mode === 'walk') {
          const ws = t * 5.2;
          hipsGroup.position.y = 0.98 + Math.abs(Math.sin(ws)) * 0.038;
          hipsGroup.rotation.z = Math.cos(ws) * 0.038;
          torsoGroup.rotation.y = Math.sin(ws) * 0.095;
          leftLegGroup.rotation.x = Math.sin(ws) * 0.54;
          rightLegGroup.rotation.x = -Math.sin(ws) * 0.54;
          leftArmGroup.rotation.x = -Math.sin(ws) * 0.46;
          rightArmGroup.rotation.x = Math.sin(ws) * 0.46;
          leftArmGroup.rotation.z = -0.08;
          rightArmGroup.rotation.z = 0.08;
          headGroup.rotation.y = -Math.sin(ws) * 0.05;
          if (hairSwayGroup) {
            hairSwayGroup.rotation.x = Math.abs(Math.cos(ws)) * 0.11 + 0.04;
            hairSwayGroup.rotation.z = -Math.sin(ws) * 0.045;
          }
        } else if (mode === 'wave') {
          hipsGroup.position.y = 0.98 + Math.sin(t * 2.4) * 0.016;
          headGroup.rotation.z = -0.06 + Math.sin(t * 4.2) * 0.03;
          headGroup.rotation.y = 0.08;
          leftArmGroup.rotation.z = -0.12;
          rightArmGroup.rotation.z = 2.45 + Math.sin(t * 8.5) * 0.28;
          rightArmGroup.rotation.x = -0.25;
          if (hairSwayGroup) {
            hairSwayGroup.rotation.z = Math.sin(t * 4.2) * 0.04;
          }
        } else if (mode === 'ride') {
          const rs = t * 5.5;
          hipsGroup.position.y = 1.06 + Math.sin(rs * 2) * 0.015;
          torsoGroup.rotation.x = 0.18;
          leftArmGroup.rotation.x = -0.72;
          rightArmGroup.rotation.x = -0.72;
          leftLegGroup.rotation.x = -0.35 + Math.sin(rs) * 0.35;
          rightLegGroup.rotation.x = -0.35 - Math.sin(rs) * 0.35;
          if (hairSwayGroup) {
            hairSwayGroup.rotation.x = 0.09 + Math.sin(rs * 2) * 0.045;
          }
          wheelMeshes.forEach((w) => {
            w.rotation.x += dt * 5.5;
          });
        } else if (mode === 'tpose') {
          hipsGroup.position.y = 0.98;
          leftArmGroup.rotation.z = -1.35;
          rightArmGroup.rotation.z = 1.35;
        }

        const glb = glbCharRef.current;
        if (glb) {
          const glbState: GlbAnimState =
            mode === 'walk'
              ? 'walk'
              : mode === 'wave'
              ? 'wave'
              : mode === 'ride'
              ? 'sit'
              : 'idle';
          glb.setAnimState(glbState);
          glb.update(dt);
        }
      }

      // Gently animate preview companion pet beside the student
      const petRig = petRigRef.current;
      if (petRig) {
        const isFlying = petRig.flying || petRig.species === 'owl' || petRig.species === 'dragon';
        petRig.root.position.y = isFlying
          ? 0.92 + Math.sin(t * 3.1) * 0.11
          : 0.02 + Math.abs(Math.sin(t * 3.4)) * 0.05;
        petRig.root.rotation.y = -0.35 + Math.sin(t * 1.4) * 0.18;
        if (petRig.wings && petRig.wings.length >= 2) {
          const flap = Math.sin(t * 8.5) * 0.45;
          petRig.wings[0].rotation.z = flap;
          petRig.wings[1].rotation.z = -flap;
        }
        if (petRig.tail) {
          petRig.tail.rotation.y = Math.sin(t * 7.2) * 0.35;
        }
      }

      // Smooth Camera Focus Interpolation
      if (cameraRef.current) {
        const isFace = camFocusRef.current === 'face';
        const targetY = isFace ? 1.84 : 1.12;
        const lookY = isFace ? 1.80 : 1.08;
        const targetZ = isFace ? 1.65 : zoomDistanceRef.current;

        cameraRef.current.position.y += (targetY - cameraRef.current.position.y) * 0.1;
        cameraRef.current.position.z += (targetZ - cameraRef.current.position.z) * 0.1;
        cameraRef.current.lookAt(0, lookY, 0);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', updateSize);
      if (petRigRef.current) {
        scene.remove(petRigRef.current.root);
        petRigRef.current = null;
      }
      if (glbCharRef.current) {
        glbCharRef.current.dispose();
        glbCharRef.current = null;
      }
      if (charRef.current) {
        charRef.current.dispose();
        charRef.current = null;
      }
      renderer.dispose();
    };
  }, [size, width, height]);

  // Rebuild Pedestal when showPedestal or studioTheme changes
  useEffect(() => {
    const pedGroup = pedestalGroupRef.current;
    if (!pedGroup) return;
    while (pedGroup.children.length > 0) {
      const child = pedGroup.children[0] as THREE.Mesh;
      if (child.geometry) child.geometry.dispose();
      pedGroup.remove(child);
    }
    if (!showPedestal) return;

    const themeObj = STUDIO_THEMES.find((t) => t.id === studioTheme) || STUDIO_THEMES[0];

    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.98, 0.08, 48),
      new THREE.MeshStandardMaterial({
        color: themeObj.pedestal,
        roughness: 0.35,
        metalness: 0.1,
      })
    );
    disc.position.y = -0.04;
    disc.receiveShadow = true;
    pedGroup.add(disc);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.94, 0.018, 12, 64),
      new THREE.MeshBasicMaterial({ color: themeObj.ring })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.002;
    pedGroup.add(ring);
  }, [showPedestal, studioTheme]);

  // Rebuild Character Mesh when any customization option changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const prevRotY = charRef.current ? charRef.current.root.rotation.y : targetRotYRef.current;
    if (glbCharRef.current) {
      glbCharRef.current.dispose();
      glbCharRef.current = null;
    }
    if (charRef.current) {
      scene.remove(charRef.current.root);
      charRef.current.dispose();
    }

    const built = buildRealisticCharacter3D(props, 'high');
    built.hipsGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) obj.visible = false;
    });

    const initialGlbState: GlbAnimState =
      animModeRef.current === 'walk'
        ? 'walk'
        : animModeRef.current === 'wave'
        ? 'wave'
        : animModeRef.current === 'ride'
        ? 'sit'
        : 'idle';

    const glb = createCustomizedGlbAvatar(
      {
        id: props.id,
        name: props.name,
        fullName: props.fullName,
        cohort: props.cohort,
        gender: props.gender,
        shirtColor: props.shirtColor,
        topColor: props.topColor,
        hairColor: props.hairColor,
        skinColor: props.skinColor,
        skinTone: props.skinTone,
        eyeColor: props.eyeColor,
        pantsColor: props.pantsColor,
        bottomColor: props.bottomColor,
        shoeColor: props.shoeColor,
        hatType: props.hatType,
        hatStyle: props.hatStyle,
        accessoryType: props.accessoryType,
        glassesStyle: props.glassesStyle,
        bagType: props.bagType,
        vehicleType: props.vehicleType,
        rideStyle: props.rideStyle,
        bodyType: props.bodyType,
        allowShopGear: true,
      },
      {
        targetHeight: 2.08,
        initialState: initialGlbState,
        priority: 'high',
      }
    );
    const hasVehicle =
      (props.rideStyle && props.rideStyle !== 'none') ||
      (props.vehicleType && props.vehicleType !== 'none');
    glb.container.position.y = hasVehicle ? 0.16 : 0;
    built.root.add(glb.container);
    built.root.rotation.y = prevRotY;
    scene.add(built.root);
    charRef.current = built;
    glbCharRef.current = glb;
  }, [
    props.id,
    props.name,
    props.fullName,
    props.cohort,
    props.gender,
    props.skinTone,
    props.skinColor,
    props.bodyScale,
    props.chubbiness,
    props.headScale,
    props.bodyType,
    props.faceShape,
    props.jawDefine,
    props.earStyle,
    props.eyeShape,
    props.eyeColor,
    props.eyeScale,
    props.eyebrowStyle,
    props.noseShape,
    props.mouthStyle,
    props.skinDetail,
    props.blush,
    props.hairStyle,
    props.hairColor,
    props.topStyle,
    props.topColor,
    props.shirtColor,
    props.topSecondary,
    props.clothingType,
    props.jacketStyle,
    props.jacketPrimary,
    props.jacketSecondary,
    props.bottomStyle,
    props.bottomColor,
    props.pantsColor,
    props.beltStyle,
    props.beltType,
    props.shoeStyle,
    props.shoeColor,
    props.hatStyle,
    props.hatType,
    JSON.stringify(props.accessories || []),
    props.accessoryType,
    props.glassesStyle,
    props.bagType,
    props.faceStyle,
    props.rideStyle,
    props.vehicleType,
    props.bikeColor,
  ]);

  // Rebuild 3D Companion Pet preview beside the character when previewPet changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (petRigRef.current) {
      scene.remove(petRigRef.current.root);
      petRigRef.current = null;
    }
    if (!props.previewPet) return;
    const pet = buildCompanionPet3D(props.previewPet, props.previewPetName || undefined);
    const isFlying = pet.flying || props.previewPet === 'owl' || props.previewPet === 'dragon';
    pet.root.scale.setScalar(0.58);
    pet.root.position.set(0.76, isFlying ? 0.92 : 0.02, 0.22);
    pet.root.rotation.y = -0.35;
    scene.add(pet.root);
    petRigRef.current = pet;
    return () => {
      if (petRigRef.current === pet) {
        scene.remove(pet.root);
        petRigRef.current = null;
      }
    };
  }, [props.previewPet, props.previewPetName]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!interactive) return;
    isDraggingRef.current = true;
    prevMouseXRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!interactive || !isDraggingRef.current) return;
    const dx = e.clientX - prevMouseXRef.current;
    prevMouseXRef.current = e.clientX;
    targetRotYRef.current += dx * 0.014;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (!interactive) return;
    zoomDistanceRef.current = Math.max(1.5, Math.min(6.5, zoomDistanceRef.current + e.deltaY * 0.0025));
  };

  const isFullWidth = className.includes('w-full');
  const isFullHeight = className.includes('h-full');

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onWheel={handleWheel}
      style={{
        width: width !== undefined ? `${width}px` : isFullWidth ? '100%' : `${size}px`,
        height: height !== undefined ? `${height}px` : isFullHeight ? '100%' : `${size}px`,
      }}
      className={`relative select-none overflow-hidden ${interactive ? 'cursor-grab active:cursor-grabbing' : ''} ${className}`}
      title={interactive ? 'Drag to rotate 360° • Scroll to zoom' : undefined}
    />
  );
};
