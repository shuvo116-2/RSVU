import * as THREE from 'three';
import type { LabMaterialLibrary } from './materials';

export type StationKey = 'overview' | 'arm' | 'humanoid' | 'rover' | 'workbench';

export interface AnimatedLabHandles {
  armTurret: THREE.Group;
  armShoulder: THREE.Group;
  armElbow: THREE.Group;
  armWrist: THREE.Group;
  gripperLeft: THREE.Mesh;
  gripperRight: THREE.Mesh;
  humanoidHead: THREE.Group;
  humanoidArmL: THREE.Group;
  humanoidArmR: THREE.Group;
  roverGroup: THREE.Group;
  roverLidar: THREE.Group;
  roverWheels: THREE.Group[];
  hologramRing: THREE.Mesh;
  dustPoints: THREE.Points;
  interactiveMeshes: THREE.Object3D[];
}

function tagStation(root: THREE.Object3D, station: StationKey): void {
  root.traverse((obj) => {
    obj.userData.station = station;
    if ((obj as THREE.Mesh).isMesh) {
      obj.layers.enable(1);
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

export function buildIndustrialRoboticArm(mats: LabMaterialLibrary): {
  root: THREE.Group;
  armTurret: THREE.Group;
  armShoulder: THREE.Group;
  armElbow: THREE.Group;
  armWrist: THREE.Group;
  gripperLeft: THREE.Mesh;
  gripperRight: THREE.Mesh;
  hologramRing: THREE.Mesh;
} {
  const root = new THREE.Group();
  root.position.set(0, 0, 0);

  // Heavy octagonal steel pedestal grounded at y=0
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.32, 0.28, 8), mats.darkSteel);
  plinth.position.y = 0.14;
  root.add(plinth);

  const trimRing = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.035, 12, 32), mats.cyanEmissive);
  trimRing.rotation.x = Math.PI / 2;
  trimRing.position.y = 0.29;
  root.add(trimRing);

  const pedestalBody = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.88, 0.65, 24), mats.matteCarbon);
  pedestalBody.position.y = 0.6;
  root.add(pedestalBody);

  // Rotating turret
  const armTurret = new THREE.Group();
  armTurret.position.y = 0.94;
  root.add(armTurret);

  const turretCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.64, 0.34, 24), mats.brushedAluminum);
  turretCollar.position.y = 0.17;
  armTurret.add(turretCollar);

  const shoulderYokeL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.56, 0.44), mats.darkSteel);
  shoulderYokeL.position.set(-0.34, 0.45, 0);
  armTurret.add(shoulderYokeL);

  const shoulderYokeR = shoulderYokeL.clone();
  shoulderYokeR.position.x = 0.34;
  armTurret.add(shoulderYokeR);

  // Shoulder joint
  const armShoulder = new THREE.Group();
  armShoulder.position.set(0, 0.56, 0);
  armTurret.add(armShoulder);

  const shoulderDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.82, 24), mats.copperCoil);
  shoulderDrum.rotation.z = Math.PI / 2;
  armShoulder.add(shoulderDrum);

  const lowerBoom = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.55, 0.36), mats.brushedAluminum);
  lowerBoom.position.y = 0.78;
  armShoulder.add(lowerBoom);

  const boomStrut = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.1, 0.14), mats.matteCarbon);
  boomStrut.position.set(0, 0.76, 0.16);
  armShoulder.add(boomStrut);

  // Elbow joint
  const armElbow = new THREE.Group();
  armElbow.position.set(0, 1.52, 0);
  armShoulder.add(armElbow);

  const elbowHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.56, 20), mats.darkSteel);
  elbowHousing.rotation.z = Math.PI / 2;
  armElbow.add(elbowHousing);

  const elbowAccent = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.025, 10, 24), mats.cyanEmissive);
  elbowAccent.rotation.y = Math.PI / 2;
  elbowAccent.position.x = 0.29;
  armElbow.add(elbowAccent);

  const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 1.32, 16), mats.brushedAluminum);
  forearm.position.y = 0.66;
  armElbow.add(forearm);

  // Wrist gimbal + dual gripper
  const armWrist = new THREE.Group();
  armWrist.position.set(0, 1.34, 0);
  armElbow.add(armWrist);

  const wristBall = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 18), mats.copperCoil);
  armWrist.add(wristBall);

  const gripperBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.2), mats.darkSteel);
  gripperBase.position.y = 0.18;
  armWrist.add(gripperBase);

  const gripperLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.1), mats.brushedAluminum);
  gripperLeft.position.set(-0.12, 0.4, 0);
  armWrist.add(gripperLeft);

  const gripperRight = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.1), mats.brushedAluminum);
  gripperRight.position.set(0.12, 0.4, 0);
  armWrist.add(gripperRight);

  const sensorTip = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 12), mats.cyanEmissive);
  sensorTip.position.y = 0.28;
  armWrist.add(sensorTip);

  // Holographic calibration ring around the pedestal
  const hologramRing = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.014, 8, 64), mats.hologramWire);
  hologramRing.rotation.x = Math.PI / 2;
  hologramRing.position.y = 0.08;
  root.add(hologramRing);

  tagStation(root, 'arm');
  hologramRing.castShadow = false;
  return { root, armTurret, armShoulder, armElbow, armWrist, gripperLeft, gripperRight, hologramRing };
}

export function buildHumanoidPrototype(mats: LabMaterialLibrary): {
  root: THREE.Group;
  humanoidHead: THREE.Group;
  humanoidArmL: THREE.Group;
  humanoidArmR: THREE.Group;
} {
  const root = new THREE.Group();
  root.position.set(-3.4, 0, -1.6);
  root.rotation.y = 0.42;

  // Diagnostic gantry base
  const standPlate = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 1.2), mats.darkSteel);
  standPlate.position.y = 0.07;
  root.add(standPlate);

  const gantryPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.25, 16), mats.brushedAluminum);
  gantryPole.position.set(0, 1.18, -0.35);
  root.add(gantryPole);

  const waistClamp = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.45), mats.darkSteel);
  waistClamp.position.set(0, 1.15, -0.15);
  root.add(waistClamp);

  // Pelvis & Torso chassis
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.22, 0.34), mats.matteCarbon);
  pelvis.position.y = 1.18;
  root.add(pelvis);

  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.42, 12), mats.copperCoil);
  spine.position.y = 1.44;
  root.add(spine);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.58, 0.42), mats.brushedAluminum);
  chest.position.y = 1.82;
  root.add(chest);

  const chestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 20), mats.cyanEmissive);
  chestCore.rotation.x = Math.PI / 2;
  chestCore.position.set(0, 1.84, 0.21);
  root.add(chestCore);

  // Optical Visor Head
  const humanoidHead = new THREE.Group();
  humanoidHead.position.set(0, 2.24, 0);
  root.add(humanoidHead);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.18, 12), mats.darkSteel);
  humanoidHead.add(neck);

  const cranium = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.38), mats.matteCarbon);
  cranium.position.y = 0.2;
  humanoidHead.add(cranium);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.05), mats.cyanEmissive);
  visor.position.set(0, 0.22, 0.19);
  humanoidHead.add(visor);

  // Articulated Left & Right Arms
  const buildArmPod = (side: -1 | 1) => {
    const g = new THREE.Group();
    g.position.set(side * 0.48, 2.0, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), mats.copperCoil);
    g.add(shoulder);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.52, 12), mats.darkSteel);
    upper.position.y = -0.28;
    g.add(upper);
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.46, 12), mats.brushedAluminum);
    fore.position.set(0, -0.72, 0.08);
    fore.rotation.x = -0.32;
    g.add(fore);
    return g;
  };

  const humanoidArmL = buildArmPod(-1);
  const humanoidArmR = buildArmPod(1);
  root.add(humanoidArmL, humanoidArmR);

  // Telemetry umbilical cable using TubeGeometry
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.2, 1.75, -0.22),
    new THREE.Vector3(0.42, 1.4, -0.42),
    new THREE.Vector3(0.3, 0.7, -0.45),
    new THREE.Vector3(0.15, 0.16, -0.35),
  ]);
  const umbilical = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.024, 8, false), mats.matteCarbon);
  root.add(umbilical);

  tagStation(root, 'humanoid');
  return { root, humanoidHead, humanoidArmL, humanoidArmR };
}

export function buildAutonomousRover(mats: LabMaterialLibrary): {
  root: THREE.Group;
  roverGroup: THREE.Group;
  roverLidar: THREE.Group;
  roverWheels: THREE.Group[];
} {
  const root = new THREE.Group();
  root.position.set(3.4, 0, -1.2);
  root.rotation.y = -0.48;

  // Calibration turntable
  const turntable = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.48, 0.16, 32), mats.darkSteel);
  turntable.position.y = 0.08;
  root.add(turntable);

  const turntableGlow = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.02, 8, 40), mats.cyanEmissive);
  turntableGlow.rotation.x = Math.PI / 2;
  turntableGlow.position.y = 0.17;
  root.add(turntableGlow);

  const roverGroup = new THREE.Group();
  roverGroup.position.y = 0.16;
  root.add(roverGroup);

  // Chassis deck
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.28, 1.54), mats.matteCarbon);
  chassis.position.y = 0.42;
  roverGroup.add(chassis);

  const topPlate = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.06, 1.42), mats.brushedAluminum);
  topPlate.position.y = 0.58;
  roverGroup.add(topPlate);

  // Stereo camera bar
  const camPod = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.18), mats.darkSteel);
  camPod.position.set(0, 0.68, 0.66);
  roverGroup.add(camPod);

  const lensL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 16), mats.cyanEmissive);
  lensL.rotation.x = Math.PI / 2;
  lensL.position.set(-0.16, 0.68, 0.76);
  const lensR = lensL.clone();
  lensR.position.x = 0.16;
  roverGroup.add(lensL, lensR);

  // Spinning LiDAR Dome
  const roverLidar = new THREE.Group();
  roverLidar.position.set(0, 0.65, 0.05);
  roverGroup.add(roverLidar);

  const lidarCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.12, 20), mats.darkSteel);
  lidarCollar.position.y = 0.06;
  roverLidar.add(lidarCollar);

  const lidarOptic = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.16, 20), mats.glassDome);
  lidarOptic.position.y = 0.2;
  roverLidar.add(lidarOptic);

  const lidarLaser = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.08), mats.cyanEmissive);
  lidarLaser.position.y = 0.2;
  roverLidar.add(lidarLaser);

  const lidarCap = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 20), mats.brushedAluminum);
  lidarCap.position.y = 0.3;
  roverLidar.add(lidarCap);

  // 4 Rocker-Bogie Wheels
  const roverWheels: THREE.Group[] = [];
  const wheelCoords: [number, number][] = [
    [-0.72, 0.54],
    [0.72, 0.54],
    [-0.72, -0.54],
    [0.72, -0.54],
  ];
  for (const [wx, wz] of wheelCoords) {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.24, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 20), mats.rubberTire);
    tire.rotation.z = Math.PI / 2;
    wg.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.2, 12), mats.brushedAluminum);
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);
    roverGroup.add(wg);
    roverWheels.push(wg);
  }

  tagStation(root, 'rover');
  return { root, roverGroup, roverLidar, roverWheels };
}

export function buildElectronicsWorkbench(mats: LabMaterialLibrary): THREE.Group {
  const root = new THREE.Group();
  root.position.set(0, 0, -4.4);

  // Workbench legs & tabletop grounded at y=0
  const legPositions: [number, number][] = [
    [-2.0, -0.55],
    [2.0, -0.55],
    [-2.0, 0.55],
    [2.0, 0.55],
  ];
  for (const [lx, lz] of legPositions) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.92, 0.1), mats.darkSteel);
    leg.position.set(lx, 0.46, lz);
    root.add(leg);
  }

  const tabletop = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 1.35), mats.matteCarbon);
  tabletop.position.y = 0.96;
  root.add(tabletop);

  const tableTrim = new THREE.Mesh(new THREE.BoxGeometry(4.44, 0.03, 1.38), mats.brushedAluminum);
  tableTrim.position.y = 0.92;
  root.add(tableTrim);

  // PCB / Virtual Breadboard
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.65), mats.pcbMat);
  pcb.position.set(-0.85, 1.02, 0.1);
  root.add(pcb);

  // Dual Oscilloscope Monitors
  const buildMonitor = (xPos: number, rotY: number) => {
    const mon = new THREE.Group();
    mon.position.set(xPos, 1.0, -0.32);
    mon.rotation.y = rotY;

    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.12), mats.darkSteel);
    stand.position.y = 0.17;
    mon.add(stand);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.72, 0.08), mats.darkSteel);
    chassis.position.y = 0.56;
    mon.add(chassis);

    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.62), mats.screenMat);
    screen.position.set(0, 0.56, 0.045);
    mon.add(screen);
    return mon;
  };

  root.add(buildMonitor(-0.7, 0.12));
  root.add(buildMonitor(0.7, -0.12));

  // Diagnostic Power Supply Unit
  const psu = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.44), mats.brushedAluminum);
  psu.position.set(1.55, 1.18, 0.05);
  root.add(psu);

  const psuLed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.02), mats.amberEmissive);
  psuLed.position.set(1.55, 1.24, 0.28);
  root.add(psuLed);

  tagStation(root, 'workbench');
  return root;
}

export function buildLabEnvironmentArchitecture(
  mats: LabMaterialLibrary,
  particleCount: number,
): {
  archGroup: THREE.Group;
  dustPoints: THREE.Points;
} {
  const archGroup = new THREE.Group();

  // Floor plane
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), mats.floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  archGroup.add(floor);

  // Overhead gantry crane frame
  const beamL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.2, 0.24), mats.darkSteel);
  beamL.position.set(-6.2, 2.6, -2.5);
  const beamR = beamL.clone();
  beamR.position.x = 6.2;
  const crossRail = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.28, 0.32), mats.darkSteel);
  crossRail.position.set(0, 5.1, -2.5);
  const lightStrip = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.05, 0.08), mats.cyanEmissive);
  lightStrip.position.set(0, 4.94, -2.5);
  archGroup.add(beamL, beamR, crossRail, lightStrip);

  // Subtle floating dust particles
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = Math.random() * 5 + 0.3;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 1;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const ptMat = new THREE.PointsMaterial({
    color: 0x7be8ff,
    size: 0.032,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(geo, ptMat);
  archGroup.add(dustPoints);

  return { archGroup, dustPoints };
}
