import * as THREE from 'three';

export interface LabMaterialLibrary {
  floorMat: THREE.MeshStandardMaterial;
  gridMat: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  brushedAluminum: THREE.MeshPhysicalMaterial;
  matteCarbon: THREE.MeshStandardMaterial;
  copperCoil: THREE.MeshStandardMaterial;
  cyanEmissive: THREE.MeshStandardMaterial;
  amberEmissive: THREE.MeshStandardMaterial;
  glassDome: THREE.MeshPhysicalMaterial;
  pcbMat: THREE.MeshStandardMaterial;
  screenMat: THREE.MeshStandardMaterial;
  rubberTire: THREE.MeshStandardMaterial;
  hologramWire: THREE.MeshBasicMaterial;
  textures: THREE.Texture[];
  dispose: () => void;
}

function createFloorGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#070C14';
    ctx.fillRect(0, 0, size, size);

    // Subtle brushed concrete speckle
    ctx.fillStyle = 'rgba(255,255,255,0.015)';
    for (let i = 0; i < 650; i++) {
      const x = (i * 73) % size;
      const y = (i * 137) % size;
      ctx.fillRect(x, y, 2, 2);
    }

    // Major & minor engineering floor grid
    ctx.strokeStyle = '#122030';
    ctx.lineWidth = 1;
    const step = size / 8;
    for (let i = 0; i <= 8; i++) {
      const p = i * step;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(0, 217, 255, 0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, size - 2, size - 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPcbTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0B1722';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#C99A3B';
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      const y = 36 + i * 32;
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(180 + (i % 4) * 30, y);
      ctx.lineTo(220 + (i % 4) * 30, y + 16);
      ctx.lineTo(480, y + 16);
      ctx.stroke();

      ctx.fillStyle = '#E0B85A';
      ctx.beginPath();
      ctx.arc(24, y, 5, 0, Math.PI * 2);
      ctx.arc(480, y + 16, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Central IC footprint
    ctx.fillStyle = '#11161C';
    ctx.fillRect(196, 196, 120, 120);
    ctx.strokeStyle = '#00D9FF';
    ctx.lineWidth = 2;
    ctx.strokeRect(196, 196, 120, 120);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createOscilloscopeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#040B12';
    ctx.fillRect(0, 0, 512, 320);

    // Graticule grid
    ctx.strokeStyle = 'rgba(0, 217, 255, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 320);
      ctx.stroke();
    }
    for (let y = 0; y <= 320; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Channel 1 PWM signal
    ctx.strokeStyle = '#00D9FF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x < 512; x += 2) {
      const sq = Math.sin(x * 0.055) > 0.15 ? -36 : 36;
      const y = 110 + sq;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Channel 2 Sensor harmonic
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x < 512; x += 2) {
      const y = 225 + Math.sin(x * 0.04) * 32 * Math.cos(x * 0.012);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createLabMaterials(renderer: THREE.WebGLRenderer, isSoftwareGl: boolean): LabMaterialLibrary {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const floorTex = createFloorGridTexture(maxAniso);
  const pcbTex = createPcbTexture(maxAniso);
  const scopeTex = createOscilloscopeTexture(maxAniso);

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.42,
    metalness: 0.25,
  });

  const gridMat = new THREE.MeshStandardMaterial({
    color: 0x0d1622,
    roughness: 0.65,
    metalness: 0.2,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const darkSteel = new THREE.MeshStandardMaterial({
    color: 0x16202c,
    metalness: 0.84,
    roughness: 0.34,
  });

  const brushedAluminum = new THREE.MeshPhysicalMaterial({
    color: 0xc2d0de,
    metalness: 0.92,
    roughness: 0.2,
    anisotropy: 0.75,
    clearcoat: 0.25,
  });

  const matteCarbon = new THREE.MeshStandardMaterial({
    color: 0x10151c,
    metalness: 0.18,
    roughness: 0.72,
  });

  const copperCoil = new THREE.MeshStandardMaterial({
    color: 0xc67c48,
    metalness: 0.92,
    roughness: 0.22,
  });

  const cyanEmissive = new THREE.MeshStandardMaterial({
    color: 0x00d9ff,
    emissive: 0x00d9ff,
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.1,
  });

  const amberEmissive = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.9,
    roughness: 0.3,
    metalness: 0.1,
  });

  const glassDome = new THREE.MeshPhysicalMaterial({
    color: 0x9fe7ff,
    metalness: 0,
    roughness: 0.08,
    transmission: isSoftwareGl ? 0 : 0.86,
    transparent: true,
    opacity: isSoftwareGl ? 0.36 : 1,
    ior: 1.52,
    thickness: 0.4,
    clearcoat: 1,
    depthWrite: false,
  });

  const pcbMat = new THREE.MeshStandardMaterial({
    map: pcbTex,
    roughness: 0.48,
    metalness: 0.3,
  });

  const screenMat = new THREE.MeshStandardMaterial({
    map: scopeTex,
    emissiveMap: scopeTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.75,
    roughness: 0.18,
    metalness: 0.1,
  });

  const rubberTire = new THREE.MeshStandardMaterial({
    color: 0x14181e,
    roughness: 0.88,
    metalness: 0.05,
  });

  const hologramWire = new THREE.MeshBasicMaterial({
    color: 0x00d9ff,
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });

  const allMaterials = [
    floorMat,
    gridMat,
    darkSteel,
    brushedAluminum,
    matteCarbon,
    copperCoil,
    cyanEmissive,
    amberEmissive,
    glassDome,
    pcbMat,
    screenMat,
    rubberTire,
    hologramWire,
  ];

  const textures = [floorTex, pcbTex, scopeTex];

  return {
    floorMat,
    gridMat,
    darkSteel,
    brushedAluminum,
    matteCarbon,
    copperCoil,
    cyanEmissive,
    amberEmissive,
    glassDome,
    pcbMat,
    screenMat,
    rubberTire,
    hologramWire,
    textures,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
