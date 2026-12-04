# Asset Credits & Licensing

All visual, 3D, and icon assets used in the **Robotics Society of Varendra University (RSVU)** platform are locally bundled or procedurally generated—zero external hotlinked URLs are used.

## 1. 3D Laboratory Geometry & Textures
- **Procedural 3D Models (`src/three/stations/*`)**:
  - 6-DOF Articulated Robotic Arm (`RoboticArmBay.tsx`), Electronics Workbench & Oscilloscopes (`ElectronicsBench.tsx`), Humanoid Prototype & Autonomous LiDAR Rover (`PrototypeZone.tsx`), and Control Desk Holographic Interface (`ControlDesk.tsx`).
  - **Source**: Custom procedural Three.js / React Three Fiber geometry authored for RSVU.
  - **License**: Apache-2.0 (project-owned).
- **Procedural Surface Textures (`src/three/materials.ts`)**:
  - Laboratory floor tile grid, gold-trace PCB solder mask, and dual-channel oscilloscope waveform textures generated via HTML5 `CanvasTexture`.
  - **License**: Apache-2.0 (project-owned).

## 2. Photography & Raster Media (`src/assets/images/`)
- `hero_robotics_lab_overview_1796388789576.jpg` — Laboratory overview architectural fallback & About showcase.
- `project_autonomous_rover_1796388789072.jpg` — Autonomous rover blueprint template visual.
- `project_line_follower_bot_1796388790478.jpg` — High-speed line-following robot PCB template visual.
- `event_robotics_workshop_1796388790853.jpg` — Robotics workshop template photograph.
- `gallery_robo_soccer_1796388789975.jpg` — Robo soccer arena template photograph.
- `lab_electronics_workstation_1796388793103.jpg` — Embedded workstation template photograph.
  - **Source**: Generated via Google AI Studio image synthesis for RSVU template slots. Replaceable with official society photography via the Admin Dashboard.

## 3. Fonts & UI Icons
- **Typography**: `Space Grotesk`, `Inter`, and `Space Mono` via Google Fonts (SIL Open Font License 1.1).
- **Icons**: `lucide-react` (ISC License).
