export const DESIGN_TOKENS = {
  background: '#05080D',
  background2: '#090F18',
  surface: '#101A27',
  accent: '#00D9FF',
  accent2: '#009BBF',
  text: '#F5F8FC',
  textMuted: '#A1AFBD',
  border: '#1B2B3B',
} as const;

export const SITE_METADATA = {
  shortName: 'RSVU',
  fullName: 'Robotics Society of Varendra University',
  institution: 'Varendra University',
  location: 'Rajshahi, Bangladesh',
  tagline: "WE DON'T JUST IMAGINE THE FUTURE. WE ENGINEER IT.",
  coordinates: { lat: 24.3745, lng: 88.6476 },
} as const;

export const HERO_LAB_STATIONS = [
  {
    id: 'entrance',
    index: '01',
    name: 'Entrance Bay',
    subtitle: 'Wide view of the robotics facility and active 6-DOF manipulator.',
    targetSection: 'about',
    targetLabel: 'Explore Society Mission',
  },
  {
    id: 'electronics',
    index: '02',
    name: 'Electronics Bench',
    subtitle: 'Virtual breadboard, microcontroller development boards, PCB traces & scopes.',
    targetSection: 'domains',
    targetLabel: 'Explore Embedded & PCB Domains',
  },
  {
    id: 'assembly',
    index: '03',
    name: 'Assembly Bay',
    subtitle: 'Articulated industrial robotic arm with real kinematic joint hierarchy.',
    targetSection: 'domains',
    targetLabel: 'Explore Robotics & Mechanical Design',
  },
  {
    id: 'prototype',
    index: '04',
    name: 'Prototype Zone',
    subtitle: 'Humanoid test torso and autonomous multi-sensor LiDAR rover.',
    targetSection: 'projects',
    targetLabel: 'View Prototype Blueprints',
  },
  {
    id: 'control',
    index: '05',
    name: 'Control Desk',
    subtitle: 'Dual telemetry monitors and holographic system interface.',
    targetSection: 'projects',
    targetLabel: 'Continue to Projects',
  },
] as const;

export type LabStationId = (typeof HERO_LAB_STATIONS)[number]['id'];
