/**
 * 24 Bespoke Text-Free 3D Architectural Story Diagrams
 * Understands every case study's real pipeline (Input -> Mechanism -> Output)
 * Spins 360 degrees and animates domain physics/data flows continuously by default.
 * Zero text — purely visual 3D sculptures, holographic cards, and animated packets.
 */
(function (global) {
    'use strict';

    const THEMES = {
        cyan: { a: [6, 182, 212], b: [56, 189, 248], c: [34, 211, 238] },
        gold: { a: [234, 179, 8], b: [245, 158, 11], c: [253, 224, 71] },
        emerald: { a: [16, 185, 129], b: [52, 211, 153], c: [110, 231, 183] },
        indigo: { a: [99, 102, 241], b: [56, 189, 248], c: [165, 180, 252] },
        purple: { a: [168, 85, 247], b: [236, 72, 153], c: [216, 180, 254] },
        amber: { a: [245, 158, 11], b: [249, 115, 22], c: [251, 191, 36] }
    };

    function curvePts(p0, p1, archZ, steps) {
        const out = [];
        const n = steps || 12;
        for (let i = 0; i <= n; i++) {
            const u = i / n;
            out.push([
                p0[0] + (p1[0] - p0[0]) * u,
                p0[1] + (p1[1] - p0[1]) * u,
                p0[2] + (p1[2] - p0[2]) * u + Math.sin(u * Math.PI) * (archZ ?? 0.30)
            ]);
        }
        return out;
    }

    const SCENES = {
        // 1. 2456.ai: User Prompt -> Semantic Magnifier over Tool Catalog -> Auto-Assembled DAG Flow
        '2456-ai-platform'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left Stage: User Query Speech Spark
            b.addGlassCard({ tx: -1.12, ty: 0, tz: 0.16, w: 0.62, h: 0.56, accent: [165, 180, 252] }, (c) => {
                I.speechBubble(c, 0, 2, 42, [165, 180, 252], false, t);
            });
            // Center Stage: Vector Tool Matrix + Sweeping Semantic Magnifier Loupe
            b.addGlassCard({ tx: -0.08, ty: 0, tz: 0.16, w: 0.78, h: 0.68, accent: [99, 102, 241] }, (c) => {
                const palette = [[56, 189, 248], [16, 185, 129], [250, 204, 21], [168, 85, 247]];
                const litIdx = Math.floor((t * 1.6) % 9);
                for (let r = 0; r < 3; r++) {
                    for (let col = 0; col < 3; col++) {
                        const idx = r * 3 + col;
                        const active = idx === litIdx || idx === (litIdx + 4) % 9;
                        const colRgb = palette[idx % 4];
                        c.fillStyle = active ? `rgba(${colRgb[0]},${colRgb[1]},${colRgb[2]},0.92)` : 'rgba(148,163,184,0.24)';
                        c.beginPath();
                        c.roundRect(-27 + col * 20, -24 + r * 18, 14, 13, 3);
                        c.fill();
                    }
                }
                I.magnifier(c, Math.sin(t * 1.4) * 14, Math.cos(t * 1.1) * 10, 32, [250, 204, 21]);
            });
            // Right Stage: Auto-Assembled Executable DAG Workflow Pipeline
            b.addGlassCard({ tx: 1.06, ty: 0, tz: 0.16, w: 0.86, h: 0.68, accent: [56, 189, 248] }, (c, cw, ch) => {
                I.dagGraph(c, 0, 0, cw * 0.88, ch * 0.82, [56, 189, 248], t);
            });
            b.addCurve(curvePts([-0.78, 0, 0.18], [-0.46, 0, 0.18], 0.18), [165, 180, 252], 2.5, (t * 0.7) % 1);
            b.addCurve(curvePts([0.34, 0, 0.18], [0.64, 0, 0.18], 0.18), [56, 189, 248], 2.8, (t * 0.7 + 0.4) % 1);
        },

        // 2. Ambica Dovetail: Paper Clipboards -> Cloud ERP + Lock -> Live Multi-Modal Fleet (Bike/Truck/Plane)
        'ambica-dovetail'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            const M = global.Scene3DCore.Models;
            // Left: Stalled Paperwork Rejected / Digitized
            b.addGlassCard({ tx: -1.12, ty: 0, tz: 0.16, w: 0.62, h: 0.58, accent: [245, 158, 11] }, (c) => {
                I.document(c, -8, 2, 30, [245, 158, 11], (t * 0.6) % 1, true, 'ok');
                I.shield(c, 16, -12, 22, [52, 211, 153], 'lock');
            });
            // Center: Cloud Healthcare ERP Hub + 3-Layer Security Core
            b.addGlassCard({ tx: -0.05, ty: 0, tz: 0.22, w: 0.78, h: 0.66, accent: [16, 185, 129] }, (c) => {
                I.cloud(c, 0, -4, 48, [56, 189, 248]);
                I.medicalCross(c, 0, 4, 24, [16, 185, 129]);
                I.histogramBars(c, 0, 24, 52, 16, [250, 204, 21], [0.4, 0.6, 0.85, 1.0]);
            });
            // Right: Live Multi-Modal Cargo Fleet (Truck on road loop + Airplane overhead)
            const truckAng = t * 0.55;
            M.truck(b, 0.98 + Math.cos(truckAng) * 0.24, Math.sin(truckAng) * 0.34, -0.22, 0.95, truckAng + Math.PI / 2, [245, 158, 11]);
            const planeAng = -t * 0.65;
            M.cargoPlane(b, 1.0 + Math.cos(planeAng) * 0.28, Math.sin(planeAng) * 0.28, 0.44 + Math.sin(t * 2) * 0.05, 0.92, planeAng - Math.PI / 2, [226, 232, 240]);
            b.addCurve(curvePts([-0.78, 0, 0.18], [-0.44, 0, 0.22], 0.2), [245, 158, 11], 2.5, (t * 0.75) % 1);
            b.addCurve(curvePts([0.36, 0, 0.22], [0.85, 0, 0.12], 0.26), [16, 185, 129], 2.5, (t * 0.75 + 0.4) % 1);
        },

        // 3. Ballyhass Adventure: Chat Query -> Deterministic Capacity/Date Sieve over Adventure Lake -> Phone Checkout
        'ballyhass-booking'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left: User Conversation + Lake Peaks Scene
            b.addGlassCard({ tx: -1.10, ty: 0, tz: 0.18, w: 0.66, h: 0.60, accent: [56, 189, 248] }, (c) => {
                I.speechBubble(c, -10, -10, 32, [56, 189, 248], false, t);
                I.calendar(c, 12, 12, 28, [16, 185, 129], Math.floor(t % 6));
            });
            // Center: Lake Adventure Terrain + Deterministic API Capacity Filter
            b.addCylinder({ tx: -0.06, ty: 0.04, tz: -0.26, sx: 0.85, sy: 0.72, sz: 0.06 }, 0.5, 0.5, 18, [6, 182, 212], { emissive: 0.35 });
            b.addCone({ tx: -0.20, ty: -0.18, tz: 0.04, sx: 0.36, sy: 0.36, sz: 0.52 }, 0.5, 8, [16, 185, 129], { spec: 0.5 });
            b.addCone({ tx: 0.12, ty: 0.22, tz: 0.02, sx: 0.32, sy: 0.32, sz: 0.44 }, 0.5, 8, [52, 211, 153], { spec: 0.5 });
            const zu = (t * 0.5) % 1;
            b.addLine([-0.20, -0.18, 0.30], [0.12, 0.22, 0.24], 'rgba(255,255,255,0.7)', 2);
            b.addDot([-0.20 + zu * 0.32, -0.18 + zu * 0.40, 0.30 - zu * 0.06], 5, '#facc15', 'rgba(250,204,21,0.7)');
            // Right: Mobile Phone Showing Instant Verified Booking Slot + Green Check
            global.Scene3DCore.Models.phone(b, 1.06, 0, 0.18, 0.96, -0.18 + Math.sin(t * 0.6) * 0.08, -0.1, [16, 185, 129], (c) => {
                I.calendar(c, 0, -10, 32, [56, 189, 248], 4);
                I.checkmark(c, 0, 20, 20, [52, 211, 153]);
            });
            b.addCurve(curvePts([-0.74, 0, 0.18], [-0.25, 0, 0.15], 0.22), [56, 189, 248], 2.4, (t * 0.7) % 1);
            b.addCurve(curvePts([0.18, 0, 0.15], [0.78, 0, 0.20], 0.24), [16, 185, 129], 2.6, (t * 0.7 + 0.45) % 1);
        },

        // 4. CoreImmersive: 2AM Call Sheet PDFs -> Laser OCR Scanner -> Film Clapperboard Slate & Storm Radar Guard
        'coreimmersive-film'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left: Unstructured Multi-Page Call Sheet PDFs Swept by Laser Scan
            b.addGlassCard({ tx: -1.10, ty: 0, tz: 0.16, w: 0.66, h: 0.62, accent: [56, 189, 248] }, (c) => {
                I.document(c, 0, 0, 44, [226, 232, 240], (t * 0.65) % 1, true, 'ok');
            });
            // Center: Iconic Hollywood Clapperboard Director Dashboard + Cinema Camera
            b.addGlassCard({ tx: -0.02, ty: 0, tz: 0.20, w: 0.74, h: 0.62, accent: [234, 179, 8] }, (c) => {
                I.clapperboard(c, 0, 4, 44, -0.25 * Math.abs(Math.sin(t * 2.2)), [250, 204, 21]);
            });
            // Right: Live Storm Radar & 6h SAG Meal Timer Shield
            b.addGlassCard({ tx: 1.06, ty: 0, tz: 0.16, w: 0.68, h: 0.60, accent: [16, 185, 129] }, (c) => {
                I.weatherRadar(c, 0, -4, 42, [56, 189, 248], t * 2.2);
                I.shield(c, 18, 16, 20, [16, 185, 129], 'check');
            });
            b.addCurve(curvePts([-0.74, 0, 0.18], [-0.40, 0, 0.20], 0.2), [56, 189, 248], 2.4, (t * 0.75) % 1);
            b.addCurve(curvePts([0.36, 0, 0.20], [0.70, 0, 0.18], 0.2), [250, 204, 21], 2.4, (t * 0.75 + 0.5) % 1);
        },

        // 5. Django Voice Agent: Phone Call Audio <-> 2-Way DB Admin Sync -> Calendar Booking + Video Bot Dossier
        'django-voice-agent'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left: Calling Phone Handset + Pulsing Conversational Waveform
            b.addGlassCard({ tx: -1.12, ty: 0, tz: 0.16, w: 0.64, h: 0.60, accent: [6, 182, 212] }, (c) => {
                I.phoneHandset(c, -8, -8, 34, [56, 189, 248], t);
                I.waveform(c, 0, 20, 56, 16, [34, 211, 238], false, t);
            });
            // Center: 2-Way Synced Database Cylinders
            for (let k = 0; k < 3; k++) {
                b.addCylinder({ tx: -0.04, ty: 0, tz: -0.10 + k * 0.19, sx: 0.48, sy: 0.48, sz: 0.11 }, 0.5, 0.5, 16, k === 2 ? [16, 185, 129] : [56, 189, 248], { spec: 0.8 });
            }
            b.addTorus({ tx: -0.04, ty: 0, tz: 0.14, sx: 0.44, sy: 0.44, sz: 0.44, rx: 0.35, rz: t * 1.1 }, 0.9, 0.06, 20, 6, [110, 231, 183], { emissive: 0.75 });
            // Right: Live Booked Calendar + Video Meeting Dossier Document
            b.addGlassCard({ tx: 1.06, ty: 0, tz: 0.18, w: 0.74, h: 0.64, accent: [16, 185, 129] }, (c) => {
                I.calendar(c, -12, 0, 38, [16, 185, 129], Math.floor((t * 1.3) % 6));
                I.document(c, 22, 4, 26, [56, 189, 248], (t * 0.5) % 1, true, 'ok');
            });
            b.addCurve(curvePts([-0.78, 0, 0.16], [-0.30, 0, 0.14], 0.2), [56, 189, 248], 2.5, (t * 0.8) % 1);
            b.addCurve(curvePts([-0.30, 0, 0.02], [-0.78, 0, 0.04], -0.15), [16, 185, 129], 2.0, (1 - (t * 0.8) % 1));
            b.addCurve(curvePts([0.24, 0, 0.14], [0.68, 0, 0.18], 0.2), [16, 185, 129], 2.5, (t * 0.8 + 0.45) % 1);
        },

        // 6. Hddisenos Automation: Blocked Cloud SaaS Bills -> Dedicated Self-Hosted VPS Tower -> Multi-Channel Tree
        'hddisenos-automation'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left: Bypassed SaaS Cloud Fee Lock-in (Red Crossed-Out Cloud)
            b.addGlassCard({ tx: -1.10, ty: 0, tz: 0.14, w: 0.58, h: 0.54, accent: [244, 63, 94] }, (c) => {
                I.cloud(c, 0, 0, 42, [244, 63, 94]);
                I.blockedSign(c, 0, 2, 34);
            });
            // Center: Dedicated Self-Hosted Enterprise VPS Server Tower (Zero z-fighting)
            global.Scene3DCore.Models.serverRack(b, -0.05, 0, 0.08, 1.05, 0, [16, 185, 129], [52, 211, 153], t);
            // Right: Automated Multi-Branch Workflow Hub (AI Vision + Social Broadcast + CRM)
            b.addGlassCard({ tx: 1.06, ty: 0, tz: 0.16, w: 0.74, h: 0.66, accent: [16, 185, 129] }, (c) => {
                I.dagGraph(c, -2, -2, 64, 48, [16, 185, 129], t);
                I.checkmark(c, 24, 22, 18, [52, 211, 153]);
            });
            b.addCurve(curvePts([-0.78, 0, 0.14], [-0.30, 0, 0.12], 0.18), [244, 63, 94], 2.0, (t * 0.6) % 1);
            b.addCurve(curvePts([0.22, 0, 0.14], [0.68, 0, 0.16], 0.22), [16, 185, 129], 2.8, (t * 0.85) % 1);
        },

        // 7. Hector Quadrotor UAV & Smart Wheelchair: 6-DOF Attitude Gimbal Flight + Corridor Wheelchair LiDAR
        'hector-quadrotor-uav'(b, t, th) {
            const M = global.Scene3DCore.Models;
            // Corridor & Doorway Structure on Lower Floor
            b.addBox({ tx: 0.72, ty: -0.60, tz: -0.14, sx: 0.84, sy: 0.12, sz: 0.44 }, [51, 65, 85], { subdiv: 2 });
            b.addBox({ tx: 0.72, ty: 0.60, tz: -0.14, sx: 0.84, sy: 0.12, sz: 0.44 }, [51, 65, 85], { subdiv: 2 });
            b.addBox({ tx: 0.72, ty: -0.44, tz: 0.06, sx: 0.10, sy: 0.22, sz: 0.44 }, [56, 189, 248], { alpha: 0.7 });
            b.addBox({ tx: 0.72, ty: 0.44, tz: 0.06, sx: 0.10, sy: 0.22, sz: 0.44 }, [56, 189, 248], { alpha: 0.7 });
            b.addBox({ tx: 0.72, ty: 0.0, tz: 0.32, sx: 0.10, sy: 1.04, sz: 0.08 }, [56, 189, 248], { emissive: 0.35, subdiv: 2 });

            // Smart Wheelchair rolling safely with front LiDAR fan rays clearing doorway
            const wcX = -0.35 + ((t * 0.22) % 1.35);
            M.wheelchair(b, wcX, 0.0, -0.22, 0.92, 0.04 * Math.sin(t), [16, 185, 129]);
            b.addCurve([[-0.55, 0, -0.28], [0.2, 0, -0.28], [1.22, 0, -0.28]], [16, 185, 129], 2.5, (t * 0.4) % 1);
            for (let k = -2; k <= 2; k++) {
                const a = k * 0.22;
                b.addLine([wcX + 0.15, 0, -0.10], [wcX + 0.15 + Math.cos(a) * 0.45, Math.sin(a) * 0.45, -0.10], 'rgba(52,211,153,0.55)', 1.5);
            }

            // Waypoint Hoop Rings + 6-DOF Quadrotor inside Pitch/Roll Attitude Gimbal
            const dx = Math.sin(t * 0.9) * 0.40 - 0.22;
            const dy = Math.cos(t * 1.1) * 0.26;
            const dz = 0.48 + Math.sin(t * 2.2) * 0.03;
            M.drone(b, dx, dy, dz, 0.98, t * 0.5, t * 8.0, [56, 189, 248]);
            b.addTorus({ tx: dx, ty: dy, tz: dz, sx: 0.42, sy: 0.42, sz: 0.42, rx: 0.4 + Math.sin(t) * 0.15, ry: Math.cos(t) * 0.15 }, 0.92, 0.035, 22, 6, [34, 211, 238], { alpha: 0.45, emissive: 0.7 });
            b.addTorus({ tx: -0.95, ty: 0.15, tz: 0.44, sx: 0.28, sy: 0.28, sz: 0.28, ry: Math.PI / 2 }, 0.85, 0.09, 16, 6, [16, 185, 129], { emissive: 0.6 });
            b.addTorus({ tx: 0.35, ty: -0.22, tz: 0.48, sx: 0.28, sy: 0.28, sz: 0.28, ry: Math.PI / 2 }, 0.85, 0.09, 16, 6, [16, 185, 129], { emissive: 0.6 });
        },

        // 8. Clearpath Husky UGV: 2D Gmapping Occupancy Grid + Costmap Inflation Rings + LiDAR Scan + Dijkstra Path
        'husky-slam-navigation'(b, t, th) {
            const M = global.Scene3DCore.Models;
            // Glowing 2D Occupancy Grid Tile Map (illuminates around rover as it scans!)
            const u = (t * 0.14) % 1;
            const rx = -1.15 + u * 2.3;
            const ry = Math.sin(u * Math.PI * 2.0) * 0.34;
            for (let gx = -3; gx <= 3; gx++) {
                for (let gy = -2; gy <= 2; gy++) {
                    const tx = gx * 0.36, ty = gy * 0.36;
                    const mapped = tx < rx + 0.55;
                    b.addBox({ tx, ty, tz: -0.34, sx: 0.31, sy: 0.31, sz: 0.02 }, mapped ? [14, 116, 144] : [30, 41, 59], { alpha: mapped ? 0.55 : 0.28 });
                }
            }
            // Obstacle Pillars with Inflated Red/Amber Costmap Danger Rings
            const obs = [[-0.50, 0.48, 0.52], [0.22, 0.50, 0.64], [0.72, -0.46, 0.56], [-0.36, -0.58, 0.46]];
            obs.forEach(([px, py, ph]) => {
                b.addCylinder({ tx: px, ty: py, tz: -0.34 + ph * 0.5, sx: 0.28, sy: 0.28, sz: ph }, 0.45, 0.5, 10, [51, 65, 85], { spec: 0.6 });
                b.addTorus({ tx: px, ty: py, tz: -0.31, sx: 0.36, sy: 0.36, sz: 0.05 }, 0.85, 0.08, 18, 6, [244, 63, 94], { alpha: 0.65, emissive: 0.5 });
            });
            // Smooth Global Dijkstra Navigation Ribbon + Goal Beacon Cylinder
            const pathPts = [];
            for (let i = 0; i <= 24; i++) {
                const pu = i / 24;
                pathPts.push([-1.15 + pu * 2.3, Math.sin(pu * Math.PI * 2.0) * 0.34, -0.28]);
            }
            b.addCurve(pathPts, [56, 189, 248], 3.2, (t * 0.4) % 1, 'rgba(56,189,248,0.8)');
            b.addCylinder({ tx: 1.15, ty: 0, tz: -0.05, sx: 0.16, sy: 0.16, sz: 0.54 }, 0.5, 0.5, 12, [16, 185, 129], { emissive: 0.75 });
            const heading = Math.atan2(Math.cos(u * Math.PI * 2.0) * 0.34 * Math.PI * 2.0, 2.3);
            M.rover(b, rx, ry, -0.22, 1.0, heading, t * 3.5, t * 5.5, [245, 158, 11]);
        },

        // 9. InstaMailAI: Raw Noisy Email Flood (Boilerplate Stripped) -> Tenant-Isolated HNSW Vector Graph -> Clean AI Draft
        'instamail-ai'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left: Flood of Raw Email Sheets + Stripped Noise Dropped Off
            b.addGlassCard({ tx: -1.10, ty: 0, tz: 0.18, w: 0.64, h: 0.62, accent: [99, 102, 241] }, (c) => {
                I.document(c, -8, -6, 30, [148, 163, 184], (t * 0.7) % 1, true, 'raw');
                I.document(c, 12, 8, 28, [56, 189, 248], (t * 0.7 + 0.3) % 1, true, 'ok');
            });
            // Stripped boilerplate scraps sinking downward
            b.addBox({ tx: -0.62, ty: 0.25, tz: -0.20 + ((t * 0.4) % 0.15) * -0.5, sx: 0.18, sy: 0.14, sz: 0.04, rx: t, rz: t }, [244, 63, 94], { alpha: 0.7 });
            // Center: 3D HNSW Hierarchical Vector Search Graph Inside Shielded Tenant Capsule
            const pts = [[0, 0, 0.20], [-0.25, -0.24, 0.40], [0.26, -0.20, 0.04], [-0.20, 0.26, 0.06], [0.22, 0.24, 0.38]];
            const rotP = pts.map(([px, py, pz]) => {
                const c = Math.cos(t * 0.6), s = Math.sin(t * 0.6);
                return [px * c - py * s, px * s + py * c, pz];
            });
            for (let i = 0; i < rotP.length; i++) {
                for (let j = i + 1; j < rotP.length; j++) b.addLine(rotP[i], rotP[j], 'rgba(129,140,248,0.65)', 1.8);
                b.addSphere({ tx: rotP[i][0], ty: rotP[i][1], tz: rotP[i][2], s: i === 0 ? 0.20 : 0.13 }, 8, 6, i === 0 ? [56, 189, 248] : [165, 180, 252], { emissive: 0.75 });
            }
            // Right: Clean RAG Auto-Drafted Email Reply
            b.addGlassCard({ tx: 1.08, ty: 0, tz: 0.18, w: 0.66, h: 0.60, accent: [16, 185, 129] }, (c) => {
                I.document(c, -4, 0, 38, [16, 185, 129], undefined, true, 'ok');
            });
            b.addCurve(curvePts([-0.76, 0, 0.18], [-0.24, 0, 0.20], 0.18), [99, 102, 241], 2.5, (t * 0.8) % 1);
            b.addCurve(curvePts([0.24, 0, 0.20], [0.74, 0, 0.18], 0.2), [16, 185, 129], 2.6, (t * 0.8 + 0.5) % 1);
        },

        // 10. Jericho AI Multi-Cloud: 5 Cloud Providers -> AI Rightsizing Swarm Shrinking Waste -> Lean Self-Healing Pods
        'jericho-ai-multicloud'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // 5 Color-Coded Cloud Nodes Orbiting Central AI FinOps Swarm Ring
            const cCols = [[245, 158, 11], [56, 189, 248], [16, 185, 129], [99, 102, 241], [244, 63, 94]];
            b.addTorus({ tx: 0, ty: 0, tz: 0.14, sx: 0.50, sy: 0.50, sz: 0.50, rx: 0.28, rz: t * 0.5 }, 0.9, 0.06, 22, 6, [250, 204, 21], { emissive: 0.7 });
            // Active Cost-Shrinking Visual Core: large bloated amber block compresses into lean glowing green cube!
            const shrink = 0.5 + 0.5 * Math.cos(t * 1.8);
            const szCore = 0.18 + shrink * 0.20;
            const cMix = [Math.round(16 + shrink * 228), Math.round(185 - shrink * 105), Math.round(129 - shrink * 60)];
            b.addBox({ tx: 0, ty: 0, tz: 0.16, sx: szCore, sy: szCore, sz: szCore, rx: 0.4, ry: t * 0.7 }, cMix, { emissive: 0.55, subdiv: 2 });

            for (let i = 0; i < 5; i++) {
                const ang = t * 0.24 + (i / 5) * Math.PI * 2;
                const cx = Math.cos(ang) * 1.24, cy = Math.sin(ang) * 1.18;
                b.addGlassCard({ tx: cx, ty: cy, tz: 0.18, w: 0.50, h: 0.40, thickness: 0.04, rz: ang + Math.PI / 2, accent: cCols[i] }, (c) => {
                    I.cloud(c, 0, 2, 34, cCols[i]);
                });
                b.addCurve(curvePts([0, 0, 0.16], [cx, cy, 0.18], 0.22), cCols[i], 2.2, (t * 0.7 + i * 0.2) % 1);
            }
        },

        // 11. MVTec AD Benchmark: Factory Hazelnut Specimen with Surface Crack + Vision Lens Scan -> Spatial Defect Heatmap
        'mvtec-defect-benchmark'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left: Rotating Hazelnut / Manufactured Industrial Specimen with Glowing Crimson Surface Crack
            const nutRot = t * 0.55;
            b.addCylinder({ tx: -0.62, ty: 0, tz: -0.24, sx: 0.85, sy: 0.85, sz: 0.08 }, 0.5, 0.5, 20, [30, 41, 59], { spec: 0.7 });
            b.addCylinder({ tx: -0.62, ty: 0, tz: -0.02, sx: 0.62, sy: 0.62, sz: 0.26, rz: nutRot }, 0.5, 0.5, 6, [148, 163, 184], { spec: 0.85 });
            b.addCylinder({ tx: -0.62, ty: 0, tz: 0.12, sx: 0.28, sy: 0.28, sz: 0.02, rz: nutRot }, 0.5, 0.5, 12, [15, 23, 42]);
            const dfX = -0.62 + Math.cos(nutRot) * 0.22, dfY = Math.sin(nutRot) * 0.22;
            b.addSphere({ tx: dfX, ty: dfY, tz: 0.16, s: 0.11 }, 8, 6, [244, 63, 94], { emissive: 0.95 });
            // Overhead Vision Camera Lens & Scan Cone
            b.addCylinder({ tx: -0.62, ty: 0, tz: 0.56, sx: 0.26, sy: 0.26, sz: 0.16 }, 0.35, 0.55, 14, [56, 189, 248], { spec: 0.85 });
            b.addCone({ tx: -0.62, ty: 0, tz: 0.30, sx: 0.48, sy: 0.48, sz: 0.38, rx: Math.PI }, 0.5, 12, [34, 211, 238], { alpha: 0.20, emissive: 0.7 });

            // Center: 3x3 Spatial Patch Token Anomaly Map (spiking red at defect coordinate)
            for (let gx = 0; gx < 3; gx++) {
                for (let gy = 0; gy < 3; gy++) {
                    const isDef = gx === 1 && gy === 1;
                    b.addBox({ tx: 0.02 + gx * 0.19, ty: (gy - 1) * 0.20, tz: isDef ? 0.14 : -0.04, sx: 0.14, sy: 0.14, sz: isDef ? 0.34 : 0.12 }, isDef ? [244, 63, 94] : [56, 189, 248], { emissive: isDef ? 0.9 : 0.3 });
                }
            }
            // Right: 3 Vision Paradigm Accuracy Bars Card (Zero-Shot CLIP vs Supervised Collapsed vs Patch Bank Winner)
            b.addGlassCard({ tx: 1.06, ty: 0, tz: 0.18, w: 0.66, h: 0.62, accent: [16, 185, 129] }, (c) => {
                I.histogramBars(c, 0, 2, 54, 42, [56, 189, 248], [0.58, 0.14, 0.92]);
                I.checkmark(c, 18, -20, 16, [16, 185, 129]);
            });
            b.addCurve(curvePts([-0.62, 0, 0.48], [0.20, 0, 0.22], 0.2), [34, 211, 238], 2.2, (t * 0.8) % 1);
            b.addCurve(curvePts([0.40, 0, 0.16], [0.74, 0, 0.18], 0.18), [16, 185, 129], 2.4, (t * 0.8 + 0.45) % 1);
        },

        // 12. Petroski Physio: Clinical Shield -> 1-Click Approval Gate (Strictly One-Way, Red Block U-Turn) -> Marketing Shoot Camera
        'petroski-physio'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left: Isolated Clinical Care Board (Medical Cross + Check Shield)
            b.addGlassCard({ tx: -1.10, ty: 0, tz: 0.16, w: 0.66, h: 0.60, accent: [16, 185, 129] }, (c) => {
                I.shield(c, 0, 0, 44, [16, 185, 129], 'check');
                I.medicalCross(c, 18, -18, 18, [52, 211, 153]);
            });
            // Center: Strict One-Way Approval Barrier Ring + Reverse Return Blocked X!
            b.addTorus({ tx: -0.04, ty: 0, tz: 0.16, sx: 0.44, sy: 0.44, sz: 0.44, ry: Math.PI / 2 }, 0.86, 0.10, 18, 6, [16, 185, 129], { emissive: 0.75 });
            b.addGlassCard({ tx: -0.04, ty: 0, tz: -0.18, w: 0.42, h: 0.34, accent: [244, 63, 94] }, (c) => {
                I.blockedSign(c, 0, 0, 26);
            });
            // Right: Marketing Filming Studio Board + Cinema Camera
            global.Scene3DCore.Models.cinemaCamera(b, 0.96, 0, 0.16, 1.05, Math.PI + Math.sin(t * 0.6) * 0.2, [15, 23, 42], [16, 185, 129]);
            b.addCurve(curvePts([-0.74, 0, 0.18], [0.68, 0, 0.18], 0.24), [52, 211, 153], 2.8, (t * 0.85) % 1);
        },

        // 13. ProspectIntelligence: Heavy Profile Payload (SHA-256 Hash) -> Anchored Server Cache Vault -> Rapid Fast Prompt Packets
        'prospect-intelligence'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left: Massive Heavy Prospect Context Documents Cached ONCE via Hash Seal
            b.addGlassCard({ tx: -1.10, ty: 0, tz: 0.18, w: 0.64, h: 0.62, accent: [99, 102, 241] }, (c) => {
                I.document(c, -8, -4, 32, [165, 180, 252], undefined, true, 'raw');
                I.shield(c, 16, 14, 22, [250, 204, 21], 'lock');
            });
            // Center: Giant Explicit Gemini Context Cache Crystal Vault
            b.addBox({ tx: -0.04, ty: 0, tz: 0.18, sx: 0.30, sy: 0.30, sz: 0.30, rx: 0.65, ry: 0.65, rz: t * 0.7 }, [99, 102, 241], { emissive: 0.45, spec: 0.9, subdiv: 2 });
            b.addTorus({ tx: -0.04, ty: 0, tz: 0.18, sx: 0.46, sy: 0.46, sz: 0.46, rx: 0.35, rz: -t * 0.5 }, 0.9, 0.07, 22, 6, [250, 204, 21], { emissive: 0.75 });
            // Right: Sales Rep Fast Query & Budget Meter Guardrail
            b.addGlassCard({ tx: 1.06, ty: 0, tz: 0.16, w: 0.68, h: 0.60, accent: [56, 189, 248] }, (c) => {
                I.speechBubble(c, -8, -6, 32, [56, 189, 248], false, t);
                I.histogramBars(c, 16, 14, 28, 22, [16, 185, 129], [0.95, 0.55, 0.25]);
            });
            b.addCurve(curvePts([-0.76, 0, 0.18], [-0.30, 0, 0.18], 0.14), [250, 204, 21], 2.2, (t * 0.35) % 1);
            b.addCurve(curvePts([0.22, 0, 0.22], [0.70, 0, 0.20], 0.2), [52, 211, 153], 2.8, (t * 1.4) % 1);
            b.addCurve(curvePts([0.70, 0, 0.10], [0.22, 0, 0.10], -0.14), [56, 189, 248], 2.4, (1 - (t * 1.4) % 1));
        },

        // 14. Qira AI: 3D Facial Landmark Mesh Digital Twin + Bidirectional EN<->RU Voice Wave -> Live Video Avatar Phone
        'qira-ai'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left: 3D Holographic Facial Landmark Mesh Portrait Card
            b.addGlassCard({ tx: -0.98, ty: 0, tz: 0.18, w: 0.74, h: 0.68, accent: [236, 72, 153] }, (c) => {
                I.faceMesh(c, 0, 0, 54, [56, 189, 248], t);
            });
            // Center: Bidirectional EN <-> RU Neural Voice & Waveform Synthesizer
            b.addGlassCard({ tx: 0.04, ty: 0, tz: 0.18, w: 0.64, h: 0.56, accent: [56, 189, 248] }, (c) => {
                I.waveform(c, 0, -10, 54, 18, [236, 72, 153], false, t);
                I.waveform(c, 0, 14, 54, 18, [56, 189, 248], false, -t);
            });
            // Right: Live Interactive Video Avatar Mobile Screen
            global.Scene3DCore.Models.phone(b, 1.06, 0, 0.18, 0.96, -0.16 + Math.sin(t * 0.7) * 0.08, -0.1, [168, 85, 247], (c) => {
                I.faceMesh(c, 0, -8, 36, [236, 72, 153], t);
                I.waveform(c, 0, 20, 34, 12, [56, 189, 248], false, t);
            });
            b.addCurve(curvePts([-0.58, 0, 0.18], [-0.30, 0, 0.18], 0.18), [236, 72, 153], 2.5, (t * 0.85) % 1);
            b.addCurve(curvePts([0.38, 0, 0.18], [0.76, 0, 0.18], 0.2), [56, 189, 248], 2.6, (t * 0.85 + 0.45) % 1);
        },

        // 15. QPharma Data Lake: Clinical Vials & Sheets -> Serverless ETL Funnel -> Bronze/Silver/Gold Data Lake
        'qpharma-data-platform'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left: Clinical Lab Vial & Multi-Center Trial Documents
            b.addGlassCard({ tx: -1.10, ty: 0, tz: 0.18, w: 0.64, h: 0.60, accent: [56, 189, 248] }, (c) => {
                I.vial(c, -14, 2, 38, [16, 185, 129], 0.7 + 0.15 * Math.sin(t * 2));
                I.document(c, 16, 2, 28, [56, 189, 248], (t * 0.6) % 1, true, 'raw');
            });
            // Center: Event-Driven AWS Glue Purifier Funnel
            b.addCone({ tx: -0.05, ty: 0, tz: 0.20, sx: 0.56, sy: 0.56, sz: 0.48, rx: Math.PI }, 0.5, 14, [6, 182, 212], { alpha: 0.78, spec: 0.7 });
            b.addTorus({ tx: -0.05, ty: 0, tz: 0.42, sx: 0.34, sy: 0.34, sz: 0.34, rz: t }, 0.85, 0.08, 16, 6, [16, 185, 129], { emissive: 0.75 });
            // Right: 3 Clean Partitioned Data Lake Tiers + Analytics Bars
            b.addGlassCard({ tx: 1.06, ty: 0, tz: 0.18, w: 0.72, h: 0.62, accent: [16, 185, 129] }, (c) => {
                I.histogramBars(c, 0, -4, 54, 34, [16, 185, 129], [0.45, 0.65, 0.85, 1.0]);
                I.checkmark(c, 22, 20, 18, [110, 231, 183]);
            });
            b.addCurve(curvePts([-0.75, 0, 0.24], [-0.22, 0, 0.38], 0.18), [56, 189, 248], 2.5, (t * 0.8) % 1);
            b.addCurve(curvePts([0.08, 0, 0.04], [0.68, 0, 0.18], 0.22), [16, 185, 129], 2.6, (t * 0.8 + 0.45) % 1);
        },

        // 16. Ranbval Conversations: 6 Platform Bubbles Merging Into One Unified AI Context Inbox & Memory
        'ranbval-conversations'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left: 6 Platform Channel Bubbles Arc Converging
            const chCols = [[16, 185, 129], [56, 189, 248], [168, 85, 247], [245, 158, 11], [244, 63, 94], [99, 102, 241]];
            for (let i = 0; i < 6; i++) {
                const ang = (i - 2.5) * 0.38;
                const cx = -1.02 + Math.abs(i - 2.5) * 0.08;
                const cy = Math.sin(ang) * 0.78;
                const cz = (i % 2 === 0 ? 0.28 : -0.02) + Math.sin(t * 2 + i) * 0.04;
                b.addGlassCard({ tx: cx, ty: cy, tz: cz, w: 0.38, h: 0.30, thickness: 0.03, accent: chCols[i] }, (c) => {
                    I.speechBubble(c, 0, 2, 24, chCols[i], false, t + i);
                });
                b.addCurve(curvePts([cx + 0.18, cy, cz], [-0.14, 0, 0.16], 0.14), chCols[i], 2.0, (t * 0.85 + i * 0.16) % 1);
            }
            // Center: Glowing Golden Memory Convergence Core
            b.addSphere({ tx: -0.08, ty: 0, tz: 0.16, s: 0.38 }, 12, 8, [234, 179, 8], { emissive: 0.65, spec: 0.9 });
            // Right: Single Unified Client Inbox Card with Synced Cross-Platform Rows
            b.addGlassCard({ tx: 0.98, ty: 0, tz: 0.18, w: 0.76, h: 0.66, accent: [250, 204, 21] }, (c, cw, ch) => {
                I.chatThreadRows(c, 0, 2, cw * 0.9, ch * 0.85, t);
            });
            b.addCurve(curvePts([0.12, 0, 0.16], [0.58, 0, 0.18], 0.18), [250, 204, 21], 2.8, (t * 0.85) % 1);
        },

        // 17. Ranbval-Core: Plaintext Request -> Zero-Trust Padlock AES-GCM Seal -> ASGI Armored Gateway -> 4 Service Nodes
        'ranbval-core'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left: Open Plaintext Data Request Entering Security Vault
            b.addGlassCard({ tx: -1.12, ty: 0, tz: 0.16, w: 0.60, h: 0.56, accent: [245, 158, 11] }, (c) => {
                I.document(c, 0, 0, 36, [245, 158, 11], undefined, false, 'raw');
            });
            // Center: Heavy Sculpted Padlock & Dual Spinning Gyro Encryption Rings
            global.Scene3DCore.Models.padlock(b, -0.06, 0, 0.12, 1.05, t * 0.45, [16, 185, 129], [34, 211, 238]);
            // Right: Encrypted Armored Microservice Cluster Nodes
            b.addGlassCard({ tx: 1.06, ty: 0, tz: 0.18, w: 0.72, h: 0.64, accent: [16, 185, 129] }, (c, cw, ch) => {
                I.shield(c, -16, -12, 24, [16, 185, 129], 'lock');
                I.shield(c, 16, -12, 24, [56, 189, 248], 'lock');
                I.dagGraph(c, 0, 14, cw * 0.8, ch * 0.44, [52, 211, 153], t);
            });
            b.addCurve(curvePts([-0.80, 0, 0.16], [-0.32, 0, 0.14], 0.18), [245, 158, 11], 2.4, (t * 0.85) % 1);
            b.addCurve(curvePts([0.22, 0, 0.14], [0.68, 0, 0.18], 0.2), [16, 185, 129], 2.8, (t * 0.85 + 0.45) % 1);
        },

        // 18. Ranbval Social V2: Dual Phones -> Self-Destructing Ephemeral Locked Capsules + 2FA Key + AI Proxy
        'ranbval-social'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            const M = global.Scene3DCore.Models;
            // Left Mobile Device Sending Private Chat
            M.phone(b, -1.04, 0, 0.16, 0.94, 0.22 + Math.sin(t * 0.5) * 0.08, -0.1, [56, 189, 248], (c) => {
                I.speechBubble(c, 0, -6, 30, [56, 189, 248], false, t);
                I.shield(c, 0, 18, 20, [16, 185, 129], 'lock');
            });
            // Center: Ephemeral Self-Destructing Privacy Shield + Evaporating Encrypted Capsule!
            b.addTorus({ tx: 0, ty: 0, tz: 0.20, sx: 0.38, sy: 0.38, sz: 0.38, rx: 0.55, rz: t * 0.7 }, 0.9, 0.075, 22, 6, [16, 185, 129], { emissive: 0.7 });
            const capU = (t * 0.65) % 1;
            const capAlpha = Math.max(0.1, 1 - Math.abs(capU - 0.5) * 1.8);
            b.addSphere({ tx: -0.58 + capU * 1.16, ty: 0, tz: 0.22 + Math.sin(capU * Math.PI) * 0.22, s: 0.22 * capAlpha + 0.06 }, 10, 8, [16, 185, 129], { emissive: 0.85, alpha: capAlpha });
            // Right Mobile Receiving & Auto-Wiping + Voice AI Call Shield
            M.phone(b, 1.04, 0, 0.16, 0.94, -0.22 + Math.sin(t * 0.5) * 0.08, -0.1, [16, 185, 129], (c) => {
                I.phoneHandset(c, 0, -10, 26, [250, 204, 21], t);
                I.checkmark(c, 0, 18, 20, [16, 185, 129]);
            });
            b.addCurve(curvePts([-0.72, 0, 0.18], [0.72, 0, 0.18], 0.34), [52, 211, 153], 2.5, (t * 0.8) % 1);
        },

        // 19. Robust Federated Perception: Heterogeneous Honest Cars + Crimson Attacker -> Trust Alignment Gate -> Clean Global Brain
        'robust-federated-perception'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            const M = global.Scene3DCore.Models;
            // Left Vehicles: Varied Sizes (Tiny data car, Medium car, Large car -> Size Invariance!) + Crimson Attacker Car
            M.car(b, -1.06, -0.48, -0.22, 0.65, 0.1, [56, 189, 248], [16, 185, 129]);
            M.car(b, -1.06, 0.06, -0.22, 0.92, 0.0, [56, 189, 248], [16, 185, 129]);
            M.car(b, -1.06, 0.60, -0.22, 0.78, -0.1, [244, 63, 94], [251, 113, 133]);

            // Center: Emerald Trust-Gated Aggregation Filter Wall
            b.addGlassCard({ tx: 0.02, ty: 0, tz: 0.18, w: 0.66, h: 0.68, accent: [16, 185, 129] }, (c) => {
                I.shield(c, 0, -6, 42, [16, 185, 129], 'check');
                I.blockedSign(c, 16, 20, 20);
            });
            // Honest gradients pass straight through; Crimson attacker deflects up/away!
            b.addCurve(curvePts([-0.74, -0.45, -0.05], [-0.28, -0.10, 0.18], 0.14), [16, 185, 129], 2.2, (t * 0.8) % 1);
            b.addCurve(curvePts([-0.72, 0.06, -0.02], [-0.28, 0.02, 0.18], 0.16), [56, 189, 248], 2.5, (t * 0.8 + 0.3) % 1);
            b.addCurve([[-0.76, 0.56, -0.04], [-0.26, 0.24, 0.12], [-0.52, 0.55, 0.55]], [244, 63, 94], 2.6, (t * 1.3) % 1);

            // Right: Clean Protected Global Autonomous Perception Car Model
            M.car(b, 1.06, 0, -0.12, 1.05, Math.sin(t * 0.5) * 0.2, [16, 185, 129], [56, 189, 248]);
            b.addCurve(curvePts([0.36, 0, 0.18], [0.76, 0, 0.06], 0.2), [16, 185, 129], 2.8, (t * 0.85 + 0.5) % 1);
        },

        // 20. Seanz Law Firm: Bilingual Chat -> GPT-4 Legal Scales Structuring Case -> Looker BI Dashboard
        'seanz-law-firm'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left: Bilingual Dual Speech Bubbles (EN + ES Dialogue)
            b.addGlassCard({ tx: -1.10, ty: 0, tz: 0.18, w: 0.66, h: 0.62, accent: [56, 189, 248] }, (c) => {
                I.speechBubble(c, -10, -12, 28, [56, 189, 248], false, t);
                I.speechBubble(c, 10, 12, 28, [168, 85, 247], true, t + 1);
            });
            // Center: Legal Scales of Justice Transforming Intake -> Case File
            b.addGlassCard({ tx: -0.02, ty: 0, tz: 0.20, w: 0.68, h: 0.64, accent: [250, 204, 21] }, (c) => {
                I.scales(c, 0, 2, 48, Math.sin(t * 1.4) * 0.18, [250, 204, 21]);
            });
            // Right: Synchronized Tri-DB BI Dashboard Bars
            b.addGlassCard({ tx: 1.06, ty: 0, tz: 0.18, w: 0.72, h: 0.62, accent: [168, 85, 247] }, (c) => {
                I.histogramBars(c, 0, -2, 54, 36, [168, 85, 247], [0.42, 0.70, 0.88, 0.96]);
                I.document(c, 22, 16, 20, [56, 189, 248], undefined, true, 'ok');
            });
            b.addCurve(curvePts([-0.74, 0, 0.18], [-0.36, 0, 0.20], 0.18), [56, 189, 248], 2.4, (t * 0.8) % 1);
            b.addCurve(curvePts([0.34, 0, 0.20], [0.68, 0, 0.18], 0.2), [168, 85, 247], 2.5, (t * 0.8 + 0.45) % 1);
        },

        // 21. Terry Accounting: Property Invoices -> OCR Scan + Duplicate Rejection -> Dual Synced Accounting Vaults
        'terry-accounting'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left: Real Estate Property + Contractor Invoice Receipts
            b.addGlassCard({ tx: -1.12, ty: 0, tz: 0.18, w: 0.64, h: 0.60, accent: [245, 158, 11] }, (c) => {
                I.house(c, -12, -4, 34, [245, 158, 11]);
                I.document(c, 16, 8, 28, [226, 232, 240], (t * 0.65) % 1, true, 'ok');
            });
            // Center: Optical Document AI Scanner + Duplicate Invoice Rejector!
            b.addGlassCard({ tx: -0.06, ty: 0, tz: 0.22, w: 0.68, h: 0.60, accent: [234, 179, 8] }, (c) => {
                I.document(c, -10, -2, 34, [52, 211, 153], (t * 0.9) % 1, true, 'ok');
                I.document(c, 18, 12, 24, [244, 63, 94], undefined, false, 'reject');
            });
            // Right: Y-Forked Simultaneous Dual-Ledger Cylinders (Buildium + QuickBooks Online)
            b.addCylinder({ tx: 1.04, ty: -0.34, tz: 0.14, sx: 0.38, sy: 0.38, sz: 0.56 }, 0.5, 0.5, 14, [16, 185, 129], { spec: 0.75 });
            b.addCylinder({ tx: 1.04, ty: 0.34, tz: 0.14, sx: 0.38, sy: 0.38, sz: 0.56 }, 0.5, 0.5, 14, [245, 158, 11], { spec: 0.75 });
            b.addCurve(curvePts([-0.76, 0, 0.18], [-0.40, 0, 0.22], 0.18), [250, 204, 21], 2.4, (t * 0.8) % 1);
            b.addCurve(curvePts([0.30, 0, 0.22], [0.88, -0.32, 0.24], 0.2), [16, 185, 129], 2.6, (t * 0.8 + 0.4) % 1);
            b.addCurve(curvePts([0.30, 0, 0.22], [0.88, 0.32, 0.24], 0.2), [245, 158, 11], 2.6, (t * 0.8 + 0.4) % 1);
        },

        // 22. Transact ULTD: Merchant Call Voice -> AI Router -> Specialist Transfer + Credit Card Fee Analyzer
        'transact-ultd'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left: Merchant Phone Call -> Natural Voice Stream
            b.addGlassCard({ tx: -1.12, ty: 0, tz: 0.16, w: 0.62, h: 0.58, accent: [234, 179, 8] }, (c) => {
                I.phoneHandset(c, -6, -8, 32, [250, 204, 21], t);
                I.waveform(c, 0, 18, 50, 15, [245, 158, 11], false, t);
            });
            // Center: Conversational Payment Switch & Rate Comparison Core
            b.addGlassCard({ tx: -0.05, ty: 0, tz: 0.18, w: 0.72, h: 0.62, accent: [56, 189, 248] }, (c) => {
                I.creditCard(c, 0, -6, 44, [250, 204, 21]);
                I.waveform(c, 0, 20, 48, 12, [56, 189, 248], false, t);
            });
            // Right: Warm Transfer Specialist Headset & Automated CRM Provisioning
            b.addGlassCard({ tx: 1.06, ty: 0, tz: 0.18, w: 0.68, h: 0.60, accent: [16, 185, 129] }, (c) => {
                I.headset(c, 0, -10, 38, [16, 185, 129]);
                I.histogramBars(c, 0, 18, 44, 18, [250, 204, 21], [0.95, 0.55, 0.35]);
            });
            b.addCurve(curvePts([-0.78, 0, 0.16], [-0.42, 0, 0.18], 0.2), [250, 204, 21], 2.5, (t * 0.8) % 1);
            b.addCurve(curvePts([0.32, 0, 0.18], [0.70, 0, 0.18], 0.2), [16, 185, 129], 2.6, (t * 0.8 + 0.45) % 1);
        },

        // 23. Universal AI Reel Generator: Noisy Mic Waveform -> Clean Studio Filter -> Vertical 9:16 Phone Playing Synced Video & Pill Karaoke
        'universal-ai-reel-generator'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left: Studio Microphone + Jagged Noisy Waveform In
            global.Scene3DCore.Models.microphone(b, -1.16, 0, 0.04, 0.92, t * 0.4, [234, 179, 8], [253, 224, 71]);
            // Center: Audio Restoration + AI Storyboard Scene Engine (Noisy -> Smooth Wave + Picture Frame)
            b.addGlassCard({ tx: -0.08, ty: 0, tz: 0.18, w: 0.82, h: 0.66, accent: [245, 158, 11] }, (c) => {
                I.waveform(c, 0, -16, 68, 18, [251, 113, 133], true, t);
                I.waveform(c, 0, 14, 68, 22, [52, 211, 153], false, t);
            });
            // Right: Upright 9:16 Vertical Smartphone Playing Live Generated Video Scene + Animated Synced Karaoke Pills!
            global.Scene3DCore.Models.phone(b, 1.02, 0, 0.18, 1.05, -0.18 + Math.sin(t * 0.6) * 0.08, -0.08, [250, 204, 21], (c, w, h) => {
                I.videoReelScene(c, 0, 0, w, h, [250, 204, 21], t);
            });
            b.addCurve(curvePts([-0.92, 0, 0.20], [-0.52, 0, 0.18], 0.2), [250, 204, 21], 2.5, (t * 0.8) % 1);
            b.addCurve(curvePts([0.36, 0, 0.18], [0.74, 0, 0.18], 0.22), [56, 189, 248], 2.8, (t * 0.8 + 0.45) % 1);
        },

        // 24. UNSW Intrusion Detection: Chaotic Packet Swarm -> ANOVA F-Test Compression Funnel -> Safe Server vs Blocked Attackers
        'unsw-intrusion-detection'(b, t, th) {
            const I = global.Scene3DCore.Icons;
            // Left: Chaotic High-Dimensional Packet Flood (Mixed Cyan & Crimson)
            for (let k = 0; k < 7; k++) {
                const py = (k - 3) * 0.18;
                const pz = ((k % 3) - 1) * 0.22 + 0.12;
                const bad = k % 2 === 1;
                const px = -1.25 + ((t * 0.6 + k * 0.14) % 0.65);
                b.addSphere({ tx: px, ty: py, tz: pz, s: 0.11 }, 8, 6, bad ? [244, 63, 94] : [56, 189, 248], { emissive: 0.8 });
            }
            // Center-Left: Horizontal ANOVA F-Test Dimensionality Compression Funnel (49 -> 15 Features)
            b.addCylinder({ tx: -0.35, ty: 0, tz: 0.14, sx: 0.68, sy: 0.68, sz: 0.54, ry: Math.PI / 2 }, 0.20, 0.56, 16, [6, 182, 212], { alpha: 0.72, spec: 0.85 });
            // Center-Right: Two-Stage Firewall Classifier Shield Separating Safe Cyan vs Quarantined Threat Spikes
            b.addGlassCard({ tx: 0.38, ty: 0, tz: 0.16, w: 0.54, h: 0.62, accent: [34, 211, 238] }, (c) => {
                I.shield(c, 0, 0, 42, [34, 211, 238], 'check');
            });
            // Clean Allowed Packets into Protected Vault on Right; Red Attacks Deflected & Binned Above
            b.addCylinder({ tx: 1.15, ty: -0.18, tz: 0.08, sx: 0.38, sy: 0.38, sz: 0.58 }, 0.5, 0.5, 14, [16, 185, 129], { spec: 0.8 });
            b.addBox({ tx: 1.05, ty: 0.42, tz: 0.36, sx: 0.26, sy: 0.26, sz: 0.26, rx: 0.3, rz: t }, [244, 63, 94], { emissive: 0.7 });
            b.addCurve([[-0.10, 0, 0.14], [0.38, -0.05, 0.14], [1.05, -0.18, 0.14]], [56, 189, 248], 2.8, (t * 0.9) % 1);
            b.addCurve([[0.10, 0.1, 0.18], [0.42, 0.24, 0.28], [1.00, 0.42, 0.38]], [244, 63, 94], 2.4, (t * 0.9 + 0.3) % 1);
        }
    };

    class Concept3DBanner {
        constructor(hostEl, slug, opts) {
            this.host = hostEl;
            this.slug = slug;
            this.opts = opts || {};
            this.sceneFn = SCENES[slug];
            if (!this.sceneFn || !global.Scene3DCore) return;

            this.theme = THEMES[Concept3DBanner.themeForSlug(slug)] || THEMES.cyan;
            this.yaw = 0.26;
            this.pitch = 0.34;
            this.phase = 0.85;
            this.dragging = false;
            this.autoSpin = !this.opts.staticMode;
            this.inView = true;
            this._lastX = 0;
            this._lastY = 0;
            this._raf = null;

            this.buildDOM();
            this.resize();
            this.draw();
            if (this.autoSpin) this.startLoop();
        }

        static themeForSlug(slug) {
            const map = {
                '2456-ai-platform': 'indigo', 'ambica-dovetail': 'amber', 'ballyhass-booking': 'emerald',
                'coreimmersive-film': 'gold', 'django-voice-agent': 'cyan', 'hddisenos-automation': 'emerald',
                'hector-quadrotor-uav': 'cyan', 'husky-slam-navigation': 'amber', 'instamail-ai': 'indigo',
                'jericho-ai-multicloud': 'cyan', 'mvtec-defect-benchmark': 'cyan', 'petroski-physio': 'emerald',
                'prospect-intelligence': 'indigo', 'qira-ai': 'purple', 'qpharma-data-platform': 'cyan',
                'ranbval-conversations': 'gold', 'ranbval-core': 'emerald', 'ranbval-social': 'emerald',
                'robust-federated-perception': 'emerald', 'seanz-law-firm': 'purple', 'terry-accounting': 'amber',
                'transact-ultd': 'gold', 'universal-ai-reel-generator': 'gold', 'unsw-intrusion-detection': 'cyan'
            };
            return map[slug] || 'cyan';
        }

        buildDOM() {
            const c = this.theme.a;
            this.host.innerHTML = '';
            const card = document.createElement('div');
            card.className = 'c3d-card';
            card.style.setProperty('--c3d-accent', `rgb(${c[0]},${c[1]},${c[2]})`);
            const stage = document.createElement('div');
            stage.className = 'c3d-stage';
            const canvas = document.createElement('canvas');
            canvas.className = 'c3d-canvas';
            stage.appendChild(canvas);
            card.appendChild(stage);
            this.host.appendChild(card);

            this.stage = stage;
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d');

            canvas.addEventListener('pointerdown', e => {
                this.dragging = true;
                this._lastX = e.clientX;
                this._lastY = e.clientY;
                if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
            });
            canvas.addEventListener('pointermove', e => {
                if (!this.dragging) return;
                const dx = e.clientX - this._lastX, dy = e.clientY - this._lastY;
                this._lastX = e.clientX; this._lastY = e.clientY;
                this.yaw += dx * 0.011;
                this.pitch = Math.max(-0.35, Math.min(1.05, this.pitch + dy * 0.008));
                this.draw();
            });
            const end = () => { this.dragging = false; };
            canvas.addEventListener('pointerup', end);
            canvas.addEventListener('pointercancel', end);
            window.addEventListener('resize', () => { this.resize(); this.draw(); });

            if (typeof IntersectionObserver !== 'undefined') {
                const io = new IntersectionObserver((entries) => {
                    this.inView = entries[0].isIntersecting;
                }, { threshold: 0 });
                io.observe(this.host);
            }
        }

        startLoop() {
            if (this._raf) return;
            const step = () => {
                const r = this.host.getBoundingClientRect();
                const visible = this.inView || (r.width > 0 && r.bottom > 0 && r.top < (window.innerHeight || 1000));
                if (!this.dragging && visible) {
                    this.phase += 0.025;
                    this.yaw += 0.0045;
                    this.draw();
                }
                this._raf = requestAnimationFrame(step);
            };
            this._raf = requestAnimationFrame(step);
        }

        resize() {
            const rect = this.stage.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            this.w = Math.max(300, rect.width || 1100);
            this.h = Math.max(220, rect.height || 460);
            this.canvas.width = Math.round(this.w * dpr);
            this.canvas.height = Math.round(this.h * dpr);
            this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        drawFloorGrid(ctx, cam) {
            const c = this.theme.a;
            const c0 = global.Scene3DCore.projectPt([0, 0, -0.25], cam);
            const rg = ctx.createRadialGradient(c0.sx, c0.sy, 15, c0.sx, c0.sy, this.w * 0.48);
            rg.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},0.20)`);
            rg.addColorStop(0.55, `rgba(${this.theme.b[0]},${this.theme.b[1]},${this.theme.b[2]},0.06)`);
            rg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = rg;
            ctx.fillRect(0, 0, this.w, this.h);

            ctx.lineWidth = 1;
            for (let g = -1.5; g <= 1.51; g += 0.3) {
                const p1 = global.Scene3DCore.projectPt([g, -1.5, -0.35], cam);
                const p2 = global.Scene3DCore.projectPt([g, 1.5, -0.35], cam);
                ctx.strokeStyle = Math.abs(g) < 0.05 ? `rgba(${c[0]},${c[1]},${c[2]},0.22)` : 'rgba(148,163,184,0.07)';
                ctx.beginPath(); ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); ctx.stroke();

                const q1 = global.Scene3DCore.projectPt([-1.5, g, -0.35], cam);
                const q2 = global.Scene3DCore.projectPt([1.5, g, -0.35], cam);
                ctx.beginPath(); ctx.moveTo(q1.sx, q1.sy); ctx.lineTo(q2.sx, q2.sy); ctx.stroke();
            }
        }

        draw() {
            const ctx = this.ctx;
            ctx.clearRect(0, 0, this.w, this.h);
            const cam = {
                w: this.w,
                h: this.h,
                yaw: this.yaw,
                pitch: this.pitch,
                scale: Math.min(this.w * 0.27, this.h * 0.60)
            };
            this.drawFloorGrid(ctx, cam);

            const batch = new global.Scene3DCore.MeshBatch();
            this.sceneFn(batch, this.phase, this.theme);
            global.Scene3DCore.renderBatch(ctx, batch, cam);
        }
    }

    function autoMount() {
        document.querySelectorAll('[data-concept-banner]').forEach(el => {
            if (el.dataset.c3dMounted) return;
            el.dataset.c3dMounted = '1';
            new Concept3DBanner(el, el.dataset.conceptBanner);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', autoMount);
    } else {
        autoMount();
    }

    global.Concept3DBannerEngine = {
        Concept3DBanner,
        SCENES,
        THEMES,
        autoMount
    };
})(window);
