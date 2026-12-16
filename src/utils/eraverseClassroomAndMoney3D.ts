import * as THREE from 'three';

export interface MonthlyEraDollarEntry {
  id: string;
  uid: string;
  name: string;
  fullName: string;
  cohort: string;
  monthlyDollars: number;
  accumulatedVaultDollars: number;
  walletDollars: number;
}

/**
 * Generates the high-resolution canvas texture for the General Monthly EraDollars Leaderboard
 * positioned between PET Classroom and Movers Classroom.
 * Displays ONLY new EraDollars earned within the active calendar month (resets monthly),
 * across ALL classes, strictly excluding Admin / Teacher Jan infinite balances.
 */
export function createMonthlyEraDollarsBoardTexture(
  entries: MonthlyEraDollarEntry[],
  activePlayerName: string,
  monthLabel: string,
  daysRemaining: number,
  maxAnisotropy: number,
  activePlayerUid?: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1536;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  // Deep High-Contrast Dark Backing (matches Central Fountain Hologram)
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 1024);
  bgGrad.addColorStop(0, '#030f1e');
  bgGrad.addColorStop(0.5, '#061930');
  bgGrad.addColorStop(1, '#030f1e');
  ctx.fillStyle = bgGrad;
  ctx.beginPath();
  ctx.roundRect(10, 10, 1516, 1004, 42);
  ctx.fill();

  // Glowing Cyan/Emerald Outer Frame
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#38bdf8';
  ctx.stroke();

  ctx.lineWidth = 4;
  ctx.strokeStyle = '#34d399';
  ctx.beginPath();
  ctx.roundRect(28, 28, 1480, 968, 32);
  ctx.stroke();

  // Header Banner
  const hdrGrad = ctx.createLinearGradient(44, 42, 1492, 178);
  hdrGrad.addColorStop(0, '#065f46');
  hdrGrad.addColorStop(0.5, '#0369a1');
  hdrGrad.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = hdrGrad;
  ctx.beginPath();
  ctx.roundRect(44, 42, 1448, 134, 24);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#67e8f9';
  ctx.stroke();

  ctx.fillStyle = '#a5f3fc';
  ctx.font = '800 24px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    `✦ TOP 5 GENERAL ERADOLLARS • ALL CLASSES (ADMIN EXCLUDED) • RESETS IN ${daysRemaining}D`,
    72,
    86
  );

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 46px Plus Jakarta Sans, sans-serif';
  ctx.fillText(`Monthly EraDollars — ${monthLabel}`, 72, 148);

  // Top-right player count badge
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.beginPath();
  ctx.roundRect(1224, 92, 240, 62, 16);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#34d399';
  ctx.stroke();
  ctx.fillStyle = '#6ee7b7';
  ctx.font = '900 26px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`TOP 5 OF ${entries.length}`, 1344, 132);

  // Column Header Bar
  const tableY = 194;
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(44, tableY, 1448, 56, 14);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.stroke();

  ctx.fillStyle = '#7dd3fc';
  ctx.font = '900 23px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('RANK & STUDENT', 74, tableY + 36);
  ctx.textAlign = 'center';
  ctx.fillText('CLASS', 760, tableY + 36);
  ctx.fillText('NEW THIS MONTH', 1055, tableY + 36);
  ctx.fillText('TOTAL BALANCE', 1350, tableY + 36);

  // Strictly Top 5 students for maximum 3D legibility
  const visibleRows = entries.slice(0, 5);
  const rowHeight = 110;
  const rowPitch = 122;

  if (visibleRows.length === 0) {
    ctx.fillStyle = '#bae6fd';
    ctx.font = '800 34px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('New month started! Earn EraDollars in class & games to claim #1!', 768, 540);
  } else {
    const hasExactUid = Boolean(activePlayerUid && activePlayerUid !== 'guest' && !activePlayerUid.startsWith('ielts'));
    visibleRows.forEach((entry, idx) => {
      const rowY = tableY + 70 + idx * rowPitch;
      const isMe = hasExactUid
        ? entry.uid === activePlayerUid || entry.id === activePlayerUid
        : Boolean(activePlayerName) &&
          (entry.name.toLowerCase() === activePlayerName.toLowerCase() ||
            entry.fullName.toLowerCase() === activePlayerName.toLowerCase());

      ctx.fillStyle = isMe
        ? 'rgba(14, 165, 233, 0.36)'
        : idx === 0
        ? 'rgba(245, 158, 11, 0.18)'
        : idx % 2 === 0
        ? 'rgba(15, 23, 42, 0.88)'
        : 'rgba(30, 41, 59, 0.84)';
      ctx.beginPath();
      ctx.roundRect(44, rowY, 1448, rowHeight, 18);
      ctx.fill();
      ctx.lineWidth = isMe ? 4 : idx === 0 ? 3 : 1.5;
      ctx.strokeStyle = isMe
        ? '#fde047'
        : idx === 0
        ? '#fbbf24'
        : 'rgba(56, 189, 248, 0.32)';
      ctx.stroke();

      // Rank Medal Circle
      const badgeBg =
        idx === 0 ? '#f59e0b' : idx === 1 ? '#cbd5e1' : idx === 2 ? '#d97706' : '#334155';
      const badgeText = idx < 3 ? '#0f172a' : '#f8fafc';
      ctx.fillStyle = badgeBg;
      ctx.beginPath();
      ctx.roundRect(68, rowY + 21, 86, 68, 16);
      ctx.fill();
      ctx.fillStyle = badgeText;
      ctx.font = '900 34px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`#${idx + 1}`, 111, rowY + 67);

      // Student Nickname (consistent with leaderboard modal)
      const displayLabel = (entry.name || entry.fullName || 'Student').slice(0, 20);
      ctx.fillStyle = isMe ? '#fde047' : '#ffffff';
      ctx.font = '900 38px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${displayLabel}${isMe ? ' (YOU)' : ''}`, 178, rowY + 68);

      // Class Badge
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.beginPath();
      ctx.roundRect(670, rowY + 27, 180, 56, 14);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.stroke();
      ctx.fillStyle = '#67e8f9';
      ctx.font = '900 26px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText((entry.cohort || 'STUDENT').slice(0, 10), 760, rowY + 64);

      // New This Month
      ctx.fillStyle = '#4ade80';
      ctx.font = '900 42px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(`+$${entry.monthlyDollars.toLocaleString()}`, 1055, rowY + 69);

      // Total Balance (Wallet + Dashboard Vault)
      const totalSaved = Math.max(0, (entry.walletDollars || 0) + (entry.accumulatedVaultDollars || 0));
      ctx.fillStyle = '#fde047';
      ctx.font = '900 36px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(`$${totalSaved.toLocaleString()}`, 1350, rowY + (entry.accumulatedVaultDollars > 0 ? 58 : 69));
      if (entry.accumulatedVaultDollars > 0) {
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '800 18px Plus Jakarta Sans, sans-serif';
        ctx.fillText(`VAULT $${entry.accumulatedVaultDollars.toLocaleString()}`, 1350, rowY + 88);
      }
    });
  }

  // Bottom Interactive CTA Pill
  const ctaGrad = ctx.createLinearGradient(160, 896, 1376, 972);
  ctaGrad.addColorStop(0, '#0284c7');
  ctaGrad.addColorStop(1, '#059669');
  ctx.fillStyle = ctaGrad;
  ctx.beginPath();
  ctx.roundRect(160, 894, 1216, 76, 38);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#fcd34d';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 30px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `CLICK BOARD OR PRESS [E] • VIEW ALL ${entries.length} STUDENTS`,
    768,
    942
  );

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates crisp procedural physical EraDollar banknote texture ($100, $50, $20, $10, $5).
 */
export function createEraDollarBillTexture(
  denomination: 100 | 50 | 20 | 10 | 5,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const palette: Record<number, { bg: string; border: string; accent: string }> = {
    100: { bg: '#dcfce7', border: '#065f46', accent: '#b45309' },
    50: { bg: '#d1fae5', border: '#047857', accent: '#0369a1' },
    20: { bg: '#ecfdf5', border: '#059669', accent: '#0f766e' },
    10: { bg: '#fef9c3', border: '#a16207', accent: '#065f46' },
    5: { bg: '#e0f2fe', border: '#0369a1', accent: '#0f766e' },
  };
  const pal = palette[denomination] || palette[20];

  // Paper base
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle guilloche lines
  ctx.strokeStyle = 'rgba(6, 95, 70, 0.12)';
  ctx.lineWidth = 2;
  for (let x = 18; x < 494; x += 18) {
    ctx.beginPath();
    ctx.moveTo(x, 16);
    ctx.lineTo(x + 12, 240);
    ctx.stroke();
  }

  // Ornate double currency border
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 488, 232);
  ctx.lineWidth = 2.5;
  ctx.strokeRect(24, 24, 464, 208);

  // Center medallion
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.ellipse(256, 128, 86, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = pal.accent;
  ctx.stroke();

  ctx.fillStyle = pal.border;
  ctx.font = '900 54px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`$${denomination}`, 256, 120);

  ctx.fillStyle = pal.accent;
  ctx.font = '900 15px Plus Jakarta Sans, sans-serif';
  ctx.fillText('ERA DOLLAR', 256, 160);

  // 4 corner denominations
  ctx.fillStyle = pal.border;
  ctx.font = '900 30px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`$${denomination}`, 38, 52);
  ctx.fillText(`$${denomination}`, 38, 204);
  ctx.textAlign = 'right';
  ctx.fillText(`$${denomination}`, 474, 52);
  ctx.fillText(`$${denomination}`, 474, 204);

  // Top & Bottom headers
  ctx.textAlign = 'center';
  ctx.font = '800 13px Plus Jakarta Sans, sans-serif';
  ctx.fillStyle = pal.border;
  ctx.fillText('ERA ENGLISH ACADEMY TREASURY', 256, 44);
  ctx.fillText('OFFICIAL CLASSROOM PHYSICAL CURRENCY', 256, 214);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates crisp student desk nameplate texture showing assigned student name & seat number.
 */
export function createDeskNameplateTexture(
  studentName: string,
  seatNumber: number,
  cohortLabel: string,
  isCurrentPlayer: boolean,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 160);
  if (isCurrentPlayer) {
    grad.addColorStop(0, '#1e3a8a');
    grad.addColorStop(1, '#065f46');
  } else {
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#1e293b');
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(6, 6, 500, 148, 18);
  ctx.fill();

  ctx.lineWidth = 6;
  ctx.strokeStyle = isCurrentPlayer ? '#fbbf24' : '#cbd5e1';
  ctx.stroke();

  // Top subtle label
  ctx.fillStyle = isCurrentPlayer ? '#fde047' : '#94a3b8';
  ctx.font = '800 22px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `SEAT #${seatNumber} • ${cohortLabel}${isCurrentPlayer ? ' • YOUR DESK' : ''}`,
    256,
    46
  );

  // Student Name
  const cleanName = (studentName || `Student #${seatNumber}`).trim();
  let fontSize = 52;
  while (fontSize > 26) {
    ctx.font = `900 ${fontSize}px Plus Jakarta Sans, sans-serif`;
    if (ctx.measureText(cleanName).width <= 456) break;
    fontSize -= 2;
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillText(cleanName, 256, 114);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Composite 3-part 3D Angled Student Desk Nameplate seated flush on the desk surface (y = 0).
 */
export function buildDeskNameplate3D(
  studentName: string,
  seatNumber: number,
  cohortLabel: string,
  isCurrentPlayer: boolean,
  maxAnisotropy: number,
  hitData?: Record<string, any>
): THREE.Group {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({
    color: isCurrentPlayer ? 0xd97706 : 0x334155,
    roughness: 0.3,
    metalness: 0.65,
  });

  // 1. Metallic/acrylic plinth base
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.04, 0.22), baseMat);
  plinth.position.y = 0.02;
  if (hitData) plinth.userData = hitData;
  group.add(plinth);

  // 2. Angled faceplate body
  const plateTex = createDeskNameplateTexture(
    studentName,
    seatNumber,
    cohortLabel,
    isCurrentPlayer,
    maxAnisotropy
  );
  const faceMat = new THREE.MeshBasicMaterial({ map: plateTex });
  const backingMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.45,
    metalness: 0.25,
  });

  // Dual-sided tent (readable both from front aisle and from student's seat)
  const frontCard = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.23, 0.024), [
    backingMat,
    backingMat,
    backingMat,
    backingMat,
    faceMat,
    faceMat,
  ]);
  frontCard.position.set(0, 0.135, 0);
  frontCard.rotation.x = -0.22;
  if (hitData) frontCard.userData = hitData;
  group.add(frontCard);

  return group;
}

/**
 * Composite multi-part 3D Physical EraDollar Cash Stack (bills + currency strap + gold coins).
 * Grounded at bottom-center (y = 0).
 */
export function buildPhysicalMoneyStack3D(
  amount: number,
  billTex: THREE.CanvasTexture,
  hitData?: Record<string, any>,
  scale = 1
): THREE.Group {
  const group = new THREE.Group();
  const stackCount = amount >= 100 ? 3 : amount >= 30 ? 2 : 1;

  const sideMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 });
  const topMat = new THREE.MeshStandardMaterial({ map: billTex, roughness: 0.62 });
  const strapMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.32,
    metalness: 0.55,
  });
  const coinMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.22,
    metalness: 0.85,
  });

  const billMats = [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];

  for (let i = 0; i < stackCount; i++) {
    const h = 0.045;
    const bundle = new THREE.Mesh(new THREE.BoxGeometry(0.36, h, 0.18), billMats);
    bundle.position.set(i * 0.02 - 0.01, h / 2 + i * h, (i % 2 === 0 ? 1 : -1) * 0.01);
    bundle.rotation.y = (i - 1) * 0.09;
    bundle.castShadow = true;
    if (hitData) bundle.userData = hitData;
    group.add(bundle);

    // Gold currency band wrapped around center of each bundle
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.065, h + 0.005, 0.186), strapMat);
    band.position.copy(bundle.position);
    band.rotation.copy(bundle.rotation);
    if (hitData) band.userData = hitData;
    group.add(band);
  }

  // Stacked metallic EraCoins beside the bills
  const coinCount = amount >= 50 ? 4 : 2;
  for (let c = 0; c < coinCount; c++) {
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.014, 14), coinMat);
    coin.position.set(0.24, 0.007 + c * 0.0145, 0.03);
    if (hitData) coin.userData = hitData;
    group.add(coin);
  }

  group.scale.setScalar(scale);
  return group;
}

/**
 * Composite 8-part Classroom Physical Money Box / Reward Treasury placed on the front Teacher Desk.
 */
export function buildClassroomTreasuryBox3D(
  bill100Tex: THREE.CanvasTexture,
  bill50Tex: THREE.CanvasTexture,
  bill20Tex: THREE.CanvasTexture,
  maxAnisotropy: number,
  hitData: Record<string, any>
): THREE.Group {
  const group = new THREE.Group();

  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.48, metalness: 0.08 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.24, metalness: 0.85 });
  const feltMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.88 });

  // Tray base & 4 wooden rim walls
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.07, 0.72), walnutMat);
  base.position.y = 0.035;
  base.castShadow = true;
  base.userData = hitData;
  group.add(base);

  const felt = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.02, 0.6), feltMat);
  felt.position.y = 0.075;
  felt.userData = hitData;
  group.add(felt);

  // Brass corner trim rails
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.16, 0.06), walnutMat);
  backWall.position.set(0, 0.11, -0.33);
  backWall.userData = hitData;
  group.add(backWall);

  const frontLip = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.1, 0.05), walnutMat);
  frontLip.position.set(0, 0.08, 0.335);
  frontLip.userData = hitData;
  group.add(frontLip);

  const brassRail = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.028, 0.06), brassMat);
  brassRail.position.set(0, 0.14, 0.335);
  brassRail.userData = hitData;
  group.add(brassRail);

  // 3 Physical EraDollar Bundles inside the Classroom Money Box ($100, $50, $20)
  const s100 = buildPhysicalMoneyStack3D(120, bill100Tex, hitData, 0.92);
  s100.position.set(-0.38, 0.085, -0.02);
  group.add(s100);

  const s50 = buildPhysicalMoneyStack3D(60, bill50Tex, hitData, 0.92);
  s50.position.set(0.02, 0.085, 0.02);
  group.add(s50);

  const s20 = buildPhysicalMoneyStack3D(40, bill20Tex, hitData, 0.92);
  s20.position.set(0.4, 0.085, -0.02);
  group.add(s20);

  // Front Brass Plaque: "CLASSROOM PHYSICAL MONEY"
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(0, 0, 512, 96);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 504, 88);
  ctx.fillStyle = '#fde047';
  ctx.font = '900 26px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('💵 CLASSROOM ERA DOLLARS', 256, 48);
  const plaqueTex = new THREE.CanvasTexture(c);
  plaqueTex.colorSpace = THREE.SRGBColorSpace;
  plaqueTex.anisotropy = maxAnisotropy;

  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(1.16, 0.2),
    new THREE.MeshBasicMaterial({ map: plaqueTex })
  );
  plaque.position.set(0, 0.14, 0.37);
  plaque.userData = hitData;
  group.add(plaque);

  return group;
}

/**
 * Holographic Fountain Monument for the General Monthly EraDollars Leaderboard Board
 * positioned in the circular West Quad roundabout between PET Classroom (z=26) and Movers Classroom (z=-26) at x=-92, z=0.
 * Mirrors the exact architectural silhouette, fountain pool, projector cone, and floating screen of the Central Fountain Leaderboard.
 */
export function buildGeneralMonthlyBoardMonument3D(
  initialTexture: THREE.CanvasTexture
): {
  group: THREE.Group;
  screenGroup: THREE.Group;
  screenMat: THREE.MeshBasicMaterial;
  beamCone: THREE.Mesh;
  clickableMeshes: THREE.Object3D[];
} {
  const group = new THREE.Group();
  const hitData = { isMonthlyDollarsBoard: true };

  // 1. Circular Fountain Basin (Exact match to Central Fountain Monument)
  const poolOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(5.2, 5.7, 0.85, 36),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.25 })
  );
  poolOuter.position.y = 0.42;
  poolOuter.castShadow = true;
  poolOuter.receiveShadow = true;
  group.add(poolOuter);

  const poolRim = new THREE.Mesh(
    new THREE.TorusGeometry(5.25, 0.14, 12, 48),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.7,
    })
  );
  poolRim.rotation.x = Math.PI / 2;
  poolRim.position.y = 0.85;
  group.add(poolRim);

  const waterPool = new THREE.Mesh(
    new THREE.CylinderGeometry(4.6, 4.6, 0.68, 32),
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.3,
      roughness: 0.12,
      metalness: 0.45,
    })
  );
  waterPool.position.y = 0.56;
  group.add(waterPool);

  // 2. Single Sleek Tapered Central Projector Pedestal (no side pillars)
  const spire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 1.45, 3.6, 24),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.45 })
  );
  spire.position.y = 2.4;
  spire.castShadow = true;
  group.add(spire);

  // 3. Holographic Projector Emitter Ring on top of Pedestal
  const emitterRing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.35, 1.05, 0.36, 28),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.85,
      roughness: 0.15,
      metalness: 0.8,
    })
  );
  emitterRing.position.y = 4.3;
  group.add(emitterRing);

  // 4. Translucent Upward Hologram Projection Light Beam Cone (strictly BELOW the screen bottom so text stays crystal clear)
  const beamCone = new THREE.Mesh(
    new THREE.ConeGeometry(3.2, 0.92, 32, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  beamCone.rotation.x = Math.PI;
  beamCone.position.y = 4.82;
  group.add(beamCone);

  // 5. Floating Double-Sided Projected Monthly EraDollars Screen (elevated cleanly above the beam cone)
  const screenGroup = new THREE.Group();
  screenGroup.position.set(0, 8.55, 0);

  const frameOuter = new THREE.Mesh(
    new THREE.BoxGeometry(10.4, 6.5, 0.16),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x0284c7,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      metalness: 0.8,
      transparent: true,
      opacity: 0.94,
    })
  );
  frameOuter.userData = hitData;
  screenGroup.add(frameOuter);

  const screenMat = new THREE.MeshBasicMaterial({
    map: initialTexture,
    transparent: false,
  });

  // Front face (facing South toward PET Classroom)
  const frontPlane = new THREE.Mesh(new THREE.PlaneGeometry(10.0, 6.15), screenMat);
  frontPlane.position.z = 0.1;
  frontPlane.userData = hitData;
  screenGroup.add(frontPlane);

  // Back face (facing North toward Movers Classroom)
  const backPlane = new THREE.Mesh(new THREE.PlaneGeometry(10.0, 6.15), screenMat);
  backPlane.position.z = -0.1;
  backPlane.rotation.y = Math.PI;
  backPlane.userData = hitData;
  screenGroup.add(backPlane);

  group.add(screenGroup);

  return {
    group,
    screenGroup,
    screenMat,
    beamCone,
    clickableMeshes: [frameOuter, frontPlane, backPlane],
  };
}
