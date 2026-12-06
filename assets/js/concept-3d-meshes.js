/**
 * Hybrid Solid 3D Mesh + Holographic Glass Card Engine & Domain Iconography
 * Zero-dependency Phong-lit 3D geometry + perspective-projected crisp vector symbols
 * Zero text — 100% visual architectural storytelling.
 */
(function (global) {
    'use strict';

    function norm3(v) {
        const l = Math.hypot(v[0], v[1], v[2]) || 1;
        return [v[0] / l, v[1] / l, v[2] / l];
    }

    function sub3(a, b) {
        return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    }

    function cross3(a, b) {
        return [
            a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0]
        ];
    }

    function dot3(a, b) {
        return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    }

    function rotVec(v, m) {
        let [x, y, z] = v;
        if (m.rx) {
            const c = Math.cos(m.rx), s = Math.sin(m.rx);
            const ny = y * c - z * s, nz = y * s + z * c;
            y = ny; z = nz;
        }
        if (m.ry) {
            const c = Math.cos(m.ry), s = Math.sin(m.ry);
            const nx = x * c + z * s, nz = -x * s + z * c;
            x = nx; z = nz;
        }
        if (m.rz) {
            const c = Math.cos(m.rz), s = Math.sin(m.rz);
            const nx = x * c - y * s, ny = x * s + y * c;
            x = nx; y = ny;
        }
        return [x, y, z];
    }

    function xformPt(p, m) {
        const sx = m.sx ?? m.s ?? 1, sy = m.sy ?? m.s ?? 1, sz = m.sz ?? m.s ?? 1;
        const r = rotVec([p[0] * sx, p[1] * sy, p[2] * sz], m);
        return [r[0] + (m.tx || 0), r[1] + (m.ty || 0), r[2] + (m.tz || 0)];
    }

    function rgba(rgb, a) {
        return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
    }

    // -------------------------------------------------------------------------
    // Crisp Anti-Aliased Vector Domain Icons (Drawn on Projected 3D Glass Cards)
    // Coordinate space inside card: centered (0,0), typical size r ~ 22-34
    // ZERO text, zero digits, pure unmistakable architectural visuals!
    // -------------------------------------------------------------------------
    const Icons = {
        cloud(c, x, y, s, rgb) {
            c.save();
            c.translate(x, y);
            const k = s / 36;
            c.scale(k, k);
            c.beginPath();
            c.moveTo(-22, 12);
            c.bezierCurveTo(-34, 12, -34, -4, -20, -6);
            c.bezierCurveTo(-18, -22, 4, -24, 10, -10);
            c.bezierCurveTo(20, -14, 32, -4, 30, 8);
            c.bezierCurveTo(32, 12, 26, 12, 22, 12);
            c.closePath();
            c.fillStyle = rgba(rgb, 0.35);
            c.fill();
            c.lineWidth = 2.4;
            c.strokeStyle = rgba(rgb, 0.95);
            c.stroke();
            c.restore();
        },

        document(c, x, y, s, rgb, scanU, mode) {
            // mode: 'ok' | 'reject' | 'raw'
            c.save();
            c.translate(x, y);
            const w = s * 0.78, h = s * 0.96;
            const x0 = -w / 2, y0 = -h / 2, fold = w * 0.28;
            c.beginPath();
            c.moveTo(x0, y0);
            c.lineTo(x0 + w - fold, y0);
            c.lineTo(x0 + w, y0 + fold);
            c.lineTo(x0 + w, y0 + h);
            c.lineTo(x0, y0 + h);
            c.closePath();
            c.fillStyle = mode === 'reject' ? 'rgba(244,63,94,0.22)' : 'rgba(226,232,240,0.16)';
            c.fill();
            c.lineWidth = 2.2;
            c.strokeStyle = rgba(rgb, 0.95);
            c.stroke();
            // Folded ear corner
            c.beginPath();
            c.moveTo(x0 + w - fold, y0);
            c.lineTo(x0 + w - fold, y0 + fold);
            c.lineTo(x0 + w, y0 + fold);
            c.stroke();

            // Graphic horizontal block bars (no letters!)
            const rows = [-0.24, -0.04, 0.16, 0.32];
            rows.forEach((ry, idx) => {
                const bw = idx === 0 ? w * 0.42 : (idx === 3 ? w * 0.48 : w * 0.66);
                c.fillStyle = idx === 0 ? rgba(rgb, 0.9) : 'rgba(203,213,225,0.6)';
                c.fillRect(x0 + w * 0.16, y0 + h * (0.5 + ry), bw, h * 0.085);
            });

            // Moving laser scan line
            if (typeof scanU === 'number') {
                const sy = y0 + h * (0.12 + scanU * 0.78);
                c.beginPath();
                c.moveTo(x0 - 3, sy);
                c.lineTo(x0 + w + 3, sy);
                c.lineWidth = 2.6;
                c.strokeStyle = '#22d3ee';
                c.stroke();
            }

            if (mode === 'reject') {
                c.beginPath();
                c.moveTo(-s * 0.22, -s * 0.22); c.lineTo(s * 0.22, s * 0.22);
                c.moveTo(s * 0.22, -s * 0.22); c.lineTo(-s * 0.22, s * 0.22);
                c.lineWidth = 3.6;
                c.strokeStyle = '#fb7185';
                c.stroke();
            } else if (mode === 'ok') {
                Icons.checkmark(c, x0 + w * 0.72, y0 + h * 0.76, s * 0.24, [52, 211, 153]);
            }
            c.restore();
        },

        calendar(c, x, y, s, rgb, activeIdx) {
            c.save();
            c.translate(x, y);
            const w = s * 0.95, h = s * 0.88;
            const x0 = -w / 2, y0 = -h / 2;
            c.beginPath();
            c.roundRect(x0, y0 + h * 0.1, w, h * 0.9, s * 0.12);
            c.fillStyle = 'rgba(15,23,42,0.75)';
            c.fill();
            c.lineWidth = 2.2;
            c.strokeStyle = rgba(rgb, 0.9);
            c.stroke();
            // Top bar + binding rings
            c.fillStyle = rgba(rgb, 0.75);
            c.fillRect(x0 + 1, y0 + h * 0.1, w - 2, h * 0.2);
            [-0.25, 0.25].forEach(bx => {
                c.beginPath();
                c.roundRect(bx * w - 2.5, y0, 5, h * 0.22, 2);
                c.fillStyle = '#e2e8f0';
                c.fill();
            });
            // 3x2 clean grid slots
            const cw = w * 0.22, ch = h * 0.18;
            for (let r = 0; r < 2; r++) {
                for (let col = 0; col < 3; col++) {
                    const idx = r * 3 + col;
                    const gx = x0 + w * 0.13 + col * (cw + w * 0.045);
                    const gy = y0 + h * 0.42 + r * (ch + h * 0.06);
                    const hit = idx === activeIdx;
                    c.fillStyle = hit ? '#10b981' : 'rgba(148,163,184,0.35)';
                    c.fillRect(gx, gy, cw, ch);
                    if (hit) {
                        c.strokeStyle = '#a7f3d0';
                        c.lineWidth = 1.6;
                        c.strokeRect(gx - 1, gy - 1, cw + 2, ch + 2);
                    }
                }
            }
            c.restore();
        },

        speechBubble(c, x, y, s, rgb, flip, animatedPhase) {
            c.save();
            c.translate(x, y);
            if (flip) c.scale(-1, 1);
            const w = s * 0.95, h = s * 0.68;
            c.beginPath();
            c.roundRect(-w / 2, -h / 2 - s * 0.06, w, h, s * 0.16);
            c.moveTo(-w * 0.22, h / 2 - s * 0.08);
            c.lineTo(-w * 0.34, h / 2 + s * 0.18);
            c.lineTo(-w * 0.04, h / 2 - s * 0.08);
            c.closePath();
            c.fillStyle = rgba(rgb, 0.3);
            c.fill();
            c.lineWidth = 2.4;
            c.strokeStyle = rgba(rgb, 0.95);
            c.stroke();
            // 3 animated typing/voice dots
            for (let i = -1; i <= 1; i++) {
                const lift = typeof animatedPhase === 'number' ? Math.sin(animatedPhase * 4 + i * 1.2) * (s * 0.04) : 0;
                c.beginPath();
                c.arc(i * (w * 0.22), -s * 0.06 + lift, s * 0.065, 0, Math.PI * 2);
                c.fillStyle = '#f8fafc';
                c.fill();
            }
            c.restore();
        },

        shield(c, x, y, s, rgb, innerMode) {
            // innerMode: 'check' | 'x' | 'lock' | 'none'
            c.save();
            c.translate(x, y);
            const r = s * 0.46;
            c.beginPath();
            c.moveTo(0, -r);
            c.lineTo(r * 0.88, -r * 0.68);
            c.quadraticCurveTo(r * 0.92, r * 0.35, 0, r);
            c.quadraticCurveTo(-r * 0.92, r * 0.35, -r * 0.88, -r * 0.68);
            c.closePath();
            c.fillStyle = rgba(rgb, 0.28);
            c.fill();
            c.lineWidth = 2.6;
            c.strokeStyle = rgba(rgb, 0.98);
            c.stroke();
            if (innerMode === 'check') {
                Icons.checkmark(c, 0, 2, s * 0.36, [110, 231, 183]);
            } else if (innerMode === 'x') {
                c.beginPath();
                c.moveTo(-s * 0.16, -s * 0.14); c.lineTo(s * 0.16, s * 0.18);
                c.moveTo(s * 0.16, -s * 0.14); c.lineTo(-s * 0.16, s * 0.18);
                c.lineWidth = 3.2;
                c.strokeStyle = '#fda4af';
                c.stroke();
            } else if (innerMode === 'lock') {
                c.beginPath();
                c.arc(0, -s * 0.08, s * 0.13, Math.PI, 0);
                c.strokeStyle = '#f8fafc';
                c.lineWidth = 2.5;
                c.stroke();
                c.fillStyle = '#f8fafc';
                c.fillRect(-s * 0.18, -s * 0.05, s * 0.36, s * 0.25);
            }
            c.restore();
        },

        checkmark(c, x, y, s, rgb) {
            c.save();
            c.translate(x, y);
            c.beginPath();
            c.moveTo(-s * 0.45, 0);
            c.lineTo(-s * 0.12, s * 0.34);
            c.lineTo(s * 0.48, -s * 0.34);
            c.lineWidth = Math.max(2.2, s * 0.22);
            c.lineCap = 'round';
            c.lineJoin = 'round';
            c.strokeStyle = rgba(rgb, 1);
            c.stroke();
            c.restore();
        },

        blockedSign(c, x, y, s) {
            c.save();
            c.translate(x, y);
            const r = s * 0.42;
            c.beginPath();
            c.arc(0, 0, r, 0, Math.PI * 2);
            c.fillStyle = 'rgba(244,63,94,0.24)';
            c.fill();
            c.lineWidth = 3;
            c.strokeStyle = '#f43f5e';
            c.stroke();
            c.beginPath();
            c.moveTo(-r * 0.65, -r * 0.65);
            c.lineTo(r * 0.65, r * 0.65);
            c.stroke();
            c.restore();
        },

        phoneHandset(c, x, y, s, rgb, pulsePhase) {
            c.save();
            c.translate(x, y);
            // Pulsing signal arcs
            if (typeof pulsePhase === 'number') {
                for (let k = 0; k < 2; k++) {
                    const p = ((pulsePhase * 0.7 + k * 0.5) % 1);
                    c.beginPath();
                    c.arc(s * 0.12, -s * 0.12, s * (0.28 + p * 0.36), -Math.PI * 0.55, Math.PI * 0.05);
                    c.lineWidth = 2.2;
                    c.strokeStyle = rgba(rgb, 0.9 * (1 - p));
                    c.stroke();
                }
            }
            c.rotate(-0.45);
            c.beginPath();
            c.roundRect(-s * 0.42, -s * 0.12, s * 0.84, s * 0.24, s * 0.1);
            c.fillStyle = rgba(rgb, 0.88);
            c.fill();
            // Earpiece & mic pods
            c.beginPath();
            c.roundRect(-s * 0.42, -s * 0.12, s * 0.22, s * 0.34, s * 0.08);
            c.roundRect(s * 0.20, -s * 0.12, s * 0.22, s * 0.34, s * 0.08);
            c.fill();
            c.restore();
        },

        waveform(c, x, y, w, h, rgb, noisy, phase) {
            c.save();
            c.translate(x, y);
            const bars = 15;
            const bw = (w / bars) * 0.62;
            const gap = w / bars;
            for (let i = 0; i < bars; i++) {
                const u = i / (bars - 1);
                let amp;
                if (noisy) {
                    amp = 0.25 + 0.75 * Math.abs(Math.sin(i * 4.7 + phase * 6) * Math.cos(i * 2.3 - phase * 4));
                } else {
                    const env = Math.sin(u * Math.PI);
                    amp = env * (0.35 + 0.6 * Math.abs(Math.sin(u * 6 + phase * 3)));
                }
                const bh = Math.max(4, h * amp);
                c.fillStyle = noisy && (i % 3 === 0) ? '#fb7185' : rgba(rgb, 0.92);
                c.beginPath();
                c.roundRect(-w / 2 + i * gap + (gap - bw) / 2, -bh / 2, bw, bh, 2);
                c.fill();
            }
            c.restore();
        },

        house(c, x, y, s, rgb) {
            c.save();
            c.translate(x, y);
            const r = s * 0.45;
            c.beginPath();
            c.moveTo(0, -r);
            c.lineTo(r * 0.95, -r * 0.1);
            c.lineTo(r * 0.72, -r * 0.1);
            c.lineTo(r * 0.72, r * 0.85);
            c.lineTo(-r * 0.72, r * 0.85);
            c.lineTo(-r * 0.72, -r * 0.1);
            c.lineTo(-r * 0.95, -r * 0.1);
            c.closePath();
            c.fillStyle = rgba(rgb, 0.28);
            c.fill();
            c.lineWidth = 2.4;
            c.strokeStyle = rgba(rgb, 0.96);
            c.stroke();
            // Illuminated window pane grid
            c.fillStyle = '#fef08a';
            c.fillRect(-r * 0.24, r * 0.08, r * 0.48, r * 0.42);
            c.restore();
        },

        creditCard(c, x, y, s, rgb) {
            c.save();
            c.translate(x, y);
            const w = s * 1.05, h = s * 0.66;
            c.beginPath();
            c.roundRect(-w / 2, -h / 2, w, h, s * 0.1);
            c.fillStyle = 'rgba(15,23,42,0.85)';
            c.fill();
            c.lineWidth = 2.2;
            c.strokeStyle = rgba(rgb, 0.95);
            c.stroke();
            // Gold EMV chip
            c.fillStyle = '#facc15';
            c.beginPath();
            c.roundRect(-w * 0.34, -h * 0.08, w * 0.2, h * 0.28, 3);
            c.fill();
            // Magstripe / contact arcs
            c.fillStyle = rgba(rgb, 0.7);
            c.fillRect(-w * 0.34, h * 0.28, w * 0.68, h * 0.09);
            for (let k = 0; k < 3; k++) {
                c.beginPath();
                c.arc(w * 0.26, -h * 0.12, 4 + k * 4, -0.7, 0.7);
                c.lineWidth = 1.8;
                c.strokeStyle = '#38bdf8';
                c.stroke();
            }
            c.restore();
        },

        scales(c, x, y, s, tilt, rgb) {
            c.save();
            c.translate(x, y);
            const r = s * 0.48;
            // Base + pillar
            c.fillStyle = rgba(rgb, 0.9);
            c.fillRect(-r * 0.45, r * 0.72, r * 0.9, r * 0.16);
            c.fillRect(-2, -r * 0.65, 4, r * 1.4);
            // Tilting Beam
            c.save();
            c.translate(0, -r * 0.58);
            c.rotate(tilt || 0);
            c.fillRect(-r * 0.78, -2.5, r * 1.56, 5);
            // Left & Right Pans
            [-r * 0.72, r * 0.72].forEach((px, idx) => {
                c.beginPath();
                c.moveTo(px, 0); c.lineTo(px - r * 0.22, r * 0.52);
                c.moveTo(px, 0); c.lineTo(px + r * 0.22, r * 0.52);
                c.lineWidth = 1.6;
                c.strokeStyle = '#e2e8f0';
                c.stroke();
                c.beginPath();
                c.arc(px, r * 0.52, r * 0.24, 0, Math.PI);
                c.fillStyle = idx === 0 ? '#38bdf8' : '#a855f7';
                c.fill();
            });
            c.restore();
            c.restore();
        },

        faceMesh(c, x, y, s, rgb, phase) {
            c.save();
            c.translate(x, y);
            const rx = s * 0.34, ry = s * 0.45;
            c.beginPath();
            c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
            c.fillStyle = rgba(rgb, 0.16);
            c.fill();
            c.lineWidth = 2;
            c.strokeStyle = rgba(rgb, 0.9);
            c.stroke();
            // Geometric Landmark Mesh Connections
            const pts = [
                [0, -ry * 0.6], [-rx * 0.48, -ry * 0.22], [rx * 0.48, -ry * 0.22],
                [0, -ry * 0.05], [-rx * 0.62, ry * 0.18], [rx * 0.62, ry * 0.18],
                [-rx * 0.32, ry * 0.45], [rx * 0.32, ry * 0.45], [0, ry * 0.78]
            ];
            const edges = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 6], [3, 7], [4, 6], [5, 7], [6, 8], [7, 8], [6, 7]];
            c.lineWidth = 1.3;
            c.strokeStyle = 'rgba(56,189,248,0.65)';
            edges.forEach(([a, b]) => {
                c.beginPath();
                c.moveTo(pts[a][0], pts[a][1]);
                c.lineTo(pts[b][0], pts[b][1]);
                c.stroke();
            });
            pts.forEach((p, idx) => {
                const pulse = 2.2 + 0.9 * Math.sin(phase * 3 + idx);
                c.beginPath();
                c.arc(p[0], p[1], pulse, 0, Math.PI * 2);
                c.fillStyle = idx === 3 ? '#f472b6' : '#38bdf8';
                c.fill();
            });
            c.restore();
        },

        clapperboard(c, x, y, s, snapAngle, rgb) {
            c.save();
            c.translate(x, y);
            const w = s * 0.95, h = s * 0.75;
            // Lower Slate Body
            c.beginPath();
            c.roundRect(-w / 2, -h * 0.22, w, h * 0.66, 4);
            c.fillStyle = 'rgba(15,23,42,0.88)';
            c.fill();
            c.lineWidth = 2.2;
            c.strokeStyle = rgba(rgb, 0.95);
            c.stroke();
            // Horizontal graphic scene bars inside slate
            c.fillStyle = rgba(rgb, 0.75);
            c.fillRect(-w * 0.36, -h * 0.05, w * 0.72, h * 0.09);
            c.fillStyle = 'rgba(148,163,184,0.5)';
            c.fillRect(-w * 0.36, h * 0.14, w * 0.45, h * 0.09);
            // Animated Striped Top Arm
            c.save();
            c.translate(-w / 2, -h * 0.22);
            c.rotate(snapAngle || -0.22);
            c.fillStyle = '#eab308';
            c.fillRect(0, -h * 0.22, w, h * 0.20);
            c.fillStyle = '#0f172a';
            for (let k = 0; k < 4; k++) {
                c.fillRect(w * (0.1 + k * 0.22), -h * 0.22, w * 0.1, h * 0.20);
            }
            c.restore();
            c.restore();
        },

        histogramBars(c, x, y, w, h, rgb, values) {
            c.save();
            c.translate(x, y);
            const vals = values || [0.4, 0.65, 0.85, 0.98];
            const n = vals.length;
            const bw = (w / n) * 0.65;
            const step = w / n;
            vals.forEach((v, i) => {
                const bh = v * h;
                c.fillStyle = i === n - 1 ? '#10b981' : rgba(rgb, 0.78);
                c.beginPath();
                c.roundRect(-w / 2 + i * step + (step - bw) / 2, h / 2 - bh, bw, bh, 3);
                c.fill();
            });
            c.restore();
        },

        videoReelScene(c, x, y, w, h, rgb, phase) {
            c.save();
            c.translate(x, y);
            // Stylized Animated Landscape Graphic inside 9:16 screen + Bottom Karaoke Sync Pills (ZERO text!)
            c.beginPath();
            c.roundRect(-w / 2, -h / 2, w, h, 5);
            c.clip();
            const grad = c.createLinearGradient(0, -h / 2, 0, h / 2);
            grad.addColorStop(0, '#1e1b4b');
            grad.addColorStop(0.65, '#312e81');
            grad.addColorStop(1, '#090d16');
            c.fillStyle = grad;
            c.fillRect(-w / 2, -h / 2, w, h);
            // Glowing sun orb
            const sunY = -h * 0.15 + Math.sin(phase * 1.5) * 3;
            c.beginPath();
            c.arc(0, sunY, w * 0.2, 0, Math.PI * 2);
            c.fillStyle = '#facc15';
            c.fill();
            // Mountain silhouette
            c.beginPath();
            c.moveTo(-w / 2, h * 0.22);
            c.lineTo(-w * 0.15, -h * 0.04);
            c.lineTo(w * 0.12, h * 0.12);
            c.lineTo(w * 0.35, -h * 0.08);
            c.lineTo(w / 2, h * 0.18);
            c.lineTo(w / 2, h * 0.25);
            c.lineTo(-w / 2, h * 0.25);
            c.closePath();
            c.fillStyle = '#0f172a';
            c.fill();
            // Pulsing Karaoke Timing Pill Bars at Bottom!
            const activePill = Math.floor((phase * 2.2) % 3);
            for (let k = 0; k < 3; k++) {
                const pw = w * (k === 1 ? 0.28 : 0.22);
                const px = -w * 0.38 + k * (w * 0.28);
                c.fillStyle = k === activePill ? '#facc15' : 'rgba(255,255,255,0.38)';
                c.beginPath();
                c.roundRect(px, h * 0.30, pw, 6, 3);
                c.fill();
            }
            c.restore();
        },

        dagGraph(c, x, y, w, h, rgb, phase) {
            c.save();
            c.translate(x, y);
            const nodes = [
                [-w * 0.34, 0, [56, 189, 248]],
                [0, -h * 0.28, [16, 185, 129]],
                [0, h * 0.28, [168, 85, 247]],
                [w * 0.34, 0, [250, 204, 21]]
            ];
            const links = [[0, 1], [0, 2], [1, 3], [2, 3]];
            links.forEach(([a, b], idx) => {
                c.beginPath();
                c.moveTo(nodes[a][0], nodes[a][1]);
                c.lineTo(nodes[b][0], nodes[b][1]);
                c.lineWidth = 2.2;
                c.strokeStyle = 'rgba(148,163,184,0.65)';
                c.stroke();
                const u = ((phase * 0.8 + idx * 0.25) % 1);
                c.beginPath();
                c.arc(nodes[a][0] + (nodes[b][0] - nodes[a][0]) * u, nodes[a][1] + (nodes[b][1] - nodes[a][1]) * u, 3.2, 0, Math.PI * 2);
                c.fillStyle = '#38bdf8';
                c.fill();
            });
            nodes.forEach(([nx, ny, col]) => {
                c.beginPath();
                c.roundRect(nx - 8, ny - 8, 16, 16, 4);
                c.fillStyle = rgba(col, 0.92);
                c.fill();
                c.lineWidth = 1.6;
                c.strokeStyle = '#f8fafc';
                c.stroke();
            });
            c.restore();
        },

        magnifier(c, x, y, s, rgb) {
            c.save();
            c.translate(x, y);
            const r = s * 0.30;
            c.beginPath();
            c.arc(-s * 0.08, -s * 0.08, r, 0, Math.PI * 2);
            c.fillStyle = rgba(rgb, 0.2);
            c.fill();
            c.lineWidth = 3;
            c.strokeStyle = rgba(rgb, 0.98);
            c.stroke();
            c.beginPath();
            c.moveTo(r * 0.55, r * 0.55);
            c.lineTo(s * 0.42, s * 0.42);
            c.lineWidth = 4;
            c.lineCap = 'round';
            c.strokeStyle = '#e2e8f0';
            c.stroke();
            c.restore();
        },

        vial(c, x, y, s, rgb, liquidLevel) {
            c.save();
            c.translate(x, y);
            const w = s * 0.42, h = s * 0.85;
            c.fillStyle = '#cbd5e1';
            c.fillRect(-w * 0.58, -h * 0.5, w * 1.16, h * 0.14);
            c.beginPath();
            c.roundRect(-w / 2, -h * 0.36, w, h * 0.86, w * 0.35);
            c.fillStyle = 'rgba(255,255,255,0.12)';
            c.fill();
            c.lineWidth = 2.2;
            c.strokeStyle = '#94a3b8';
            c.stroke();
            const lh = h * 0.72 * (liquidLevel || 0.65);
            c.fillStyle = rgba(rgb, 0.88);
            c.beginPath();
            c.roundRect(-w * 0.42, h * 0.46 - lh, w * 0.84, lh, w * 0.28);
            c.fill();
            c.restore();
        },

        medicalCross(c, x, y, s, rgb) {
            c.save();
            c.translate(x, y);
            const arm = s * 0.26, len = s * 0.74;
            c.fillStyle = rgba(rgb, 0.95);
            c.beginPath();
            c.roundRect(-arm / 2, -len / 2, arm, len, 3);
            c.roundRect(-len / 2, -arm / 2, len, arm, 3);
            c.fill();
            c.restore();
        },

        headset(c, x, y, s, rgb) {
            c.save();
            c.translate(x, y);
            c.beginPath();
            c.arc(0, 0, s * 0.38, Math.PI, 0);
            c.lineWidth = 3;
            c.strokeStyle = rgba(rgb, 0.95);
            c.stroke();
            c.fillStyle = rgba(rgb, 0.9);
            c.beginPath();
            c.roundRect(-s * 0.46, -s * 0.04, s * 0.16, s * 0.30, 4);
            c.roundRect(s * 0.30, -s * 0.04, s * 0.16, s * 0.30, 4);
            c.fill();
            c.restore();
        },

        weatherRadar(c, x, y, s, rgb, sweepAngle) {
            c.save();
            c.translate(x, y);
            const r = s * 0.44;
            [1, 0.65, 0.32].forEach(f => {
                c.beginPath();
                c.arc(0, 0, r * f, 0, Math.PI * 2);
                c.lineWidth = 1.4;
                c.strokeStyle = rgba(rgb, 0.45);
                c.stroke();
            });
            c.beginPath();
            c.moveTo(0, 0);
            c.arc(0, 0, r, sweepAngle, sweepAngle + 0.75);
            c.closePath();
            c.fillStyle = rgba(rgb, 0.45);
            c.fill();
            c.beginPath();
            c.arc(Math.cos(sweepAngle + 0.4) * r * 0.55, Math.sin(sweepAngle + 0.4) * r * 0.55, 3, 0, Math.PI * 2);
            c.fillStyle = '#34d399';
            c.fill();
            c.restore();
        },

        chatThreadRows(c, x, y, w, h, phase) {
            c.save();
            c.translate(x, y);
            const cols = [[16, 185, 129], [56, 189, 248], [168, 85, 247], [245, 158, 11]];
            for (let i = 0; i < 4; i++) {
                const ry = -h * 0.34 + i * (h * 0.22);
                const pulse = ((Math.floor(phase * 1.4)) % 4) === i;
                c.fillStyle = pulse ? 'rgba(56,189,248,0.22)' : 'rgba(255,255,255,0.08)';
                c.beginPath();
                c.roundRect(-w * 0.44, ry - 5, w * 0.88, 10, 4);
                c.fill();
                // Channel avatar dot
                c.beginPath();
                c.arc(-w * 0.36, ry, 3.6, 0, Math.PI * 2);
                c.fillStyle = rgba(cols[i], 0.95);
                c.fill();
                // Message strip
                c.fillStyle = 'rgba(226,232,240,0.72)';
                c.fillRect(-w * 0.26, ry - 2, w * (0.48 + (i % 2) * 0.16), 4);
            }
            c.restore();
        }
    };

    // -------------------------------------------------------------------------
    // Mesh Batch Accumulator
    // -------------------------------------------------------------------------
    class MeshBatch {
        constructor() {
            this.tris = [];
            this.lines = [];
            this.dots = [];
            this.cards = [];
        }

        addTri(a, b, c, rgb, opts) {
            this.tris.push({ a, b, c, rgb, o: opts || {} });
        }

        addQuad(a, b, c, d, rgb, opts) {
            this.addTri(a, b, c, rgb, opts);
            this.addTri(a, c, d, rgb, opts);
        }

        addLine(a, b, color, width, glow) {
            this.lines.push({ a, b, color, width: width || 2, glow: glow || 0 });
        }

        addDot(p, radius, color, glow) {
            this.dots.push({ p, r: radius || 4, color, glow: glow || 0 });
        }

        /**
         * Extruded 3D Glass Card with perspective-mapped crisp vector art!
         * Translucent holographic design stays readable across 360° orbit.
         */
        addGlassCard(opts, drawFn) {
            this.cards.push({
                tx: opts.tx || 0,
                ty: opts.ty || 0,
                tz: opts.tz || 0,
                w: opts.w || 0.72,
                h: opts.h || 0.56,
                thickness: opts.thickness ?? 0.045,
                rx: opts.rx || 0,
                ry: opts.ry || 0,
                rz: opts.rz || 0,
                accent: opts.accent || [56, 189, 248],
                bg: opts.bg || [12, 20, 38],
                drawFn: drawFn || null
            });
        }

        addBox(m, rgb, opts) {
            const hx = 0.5, hy = 0.5, hz = 0.5;
            const corners = [
                [-hx, -hy, -hz], [hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz],
                [-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]
            ].map(p => xformPt(p, m));
            const faces = [
                [0, 3, 2, 1], [4, 5, 6, 7],
                [0, 1, 5, 4], [1, 2, 6, 5],
                [2, 3, 7, 6], [3, 0, 4, 7]
            ];
            const n = (opts && opts.subdiv) || ((m.sx || m.s || 1) > 0.30 || (m.sy || m.s || 1) > 0.30 || (m.sz || m.s || 1) > 0.30 ? 3 : 1);
            const bilerp = (p0, p1, p2, p3, u, v) => [
                (1 - u) * (1 - v) * p0[0] + u * (1 - v) * p1[0] + u * v * p2[0] + (1 - u) * v * p3[0],
                (1 - u) * (1 - v) * p0[1] + u * (1 - v) * p1[1] + u * v * p2[1] + (1 - u) * v * p3[1],
                (1 - u) * (1 - v) * p0[2] + u * (1 - v) * p1[2] + u * v * p2[2] + (1 - u) * v * p3[2]
            ];
            faces.forEach(f => {
                const c0 = corners[f[0]], c1 = corners[f[1]], c2 = corners[f[2]], c3 = corners[f[3]];
                if (n <= 1) {
                    this.addQuad(c0, c1, c2, c3, rgb, opts);
                    return;
                }
                for (let iu = 0; iu < n; iu++) {
                    const u0 = iu / n, u1 = (iu + 1) / n;
                    for (let iv = 0; iv < n; iv++) {
                        const v0 = iv / n, v1 = (iv + 1) / n;
                        this.addQuad(
                            bilerp(c0, c1, c2, c3, u0, v0),
                            bilerp(c0, c1, c2, c3, u1, v0),
                            bilerp(c0, c1, c2, c3, u1, v1),
                            bilerp(c0, c1, c2, c3, u0, v1),
                            rgb, opts
                        );
                    }
                }
            });
        }

        addCylinder(m, rTop, rBot, segs, rgb, opts) {
            const s = segs || 12;
            const topRing = [], botRing = [];
            for (let i = 0; i < s; i++) {
                const a = (i / s) * Math.PI * 2;
                const ca = Math.cos(a), sa = Math.sin(a);
                topRing.push(xformPt([rTop * ca, rTop * sa, 0.5], m));
                botRing.push(xformPt([rBot * ca, rBot * sa, -0.5], m));
            }
            const cTop = xformPt([0, 0, 0.5], m);
            const cBot = xformPt([0, 0, -0.5], m);
            for (let i = 0; i < s; i++) {
                const j = (i + 1) % s;
                this.addQuad(botRing[i], botRing[j], topRing[j], topRing[i], rgb, opts);
                this.addTri(cTop, topRing[i], topRing[j], rgb, opts);
                this.addTri(cBot, botRing[j], botRing[i], rgb, opts);
            }
        }

        addCone(m, rad, segs, rgb, opts) {
            this.addCylinder(m, 0.001, rad, segs || 12, rgb, opts);
        }

        addSphere(m, segsU, segsV, rgb, opts) {
            const su = segsU || 12, sv = segsV || 8;
            const ring = [];
            for (let iv = 0; iv <= sv; iv++) {
                const phi = (iv / sv) * Math.PI;
                const z = Math.cos(phi) * 0.5;
                const r = Math.sin(phi) * 0.5;
                const row = [];
                for (let iu = 0; iu <= su; iu++) {
                    const th = (iu / su) * Math.PI * 2;
                    row.push(xformPt([r * Math.cos(th), r * Math.sin(th), z], m));
                }
                ring.push(row);
            }
            for (let iv = 0; iv < sv; iv++) {
                for (let iu = 0; iu < su; iu++) {
                    this.addQuad(ring[iv][iu], ring[iv + 1][iu], ring[iv + 1][iu + 1], ring[iv][iu + 1], rgb, opts);
                }
            }
        }

        addTorus(m, majorR, tubeR, segsU, segsV, rgb, opts) {
            const su = segsU || 20, sv = segsV || 8;
            const grid = [];
            for (let iu = 0; iu <= su; iu++) {
                const u = (iu / su) * Math.PI * 2;
                const cu = Math.cos(u), suu = Math.sin(u);
                const row = [];
                for (let iv = 0; iv <= sv; iv++) {
                    const v = (iv / sv) * Math.PI * 2;
                    const cv = Math.cos(v), svv = Math.sin(v);
                    const r = majorR + tubeR * cv;
                    row.push(xformPt([r * cu, r * suu, tubeR * svv], m));
                }
                grid.push(row);
            }
            for (let iu = 0; iu < su; iu++) {
                for (let iv = 0; iv < sv; iv++) {
                    this.addQuad(grid[iu][iv], grid[iu + 1][iv], grid[iu + 1][iv + 1], grid[iu][iv + 1], rgb, opts);
                }
            }
        }

        addCurve(pts, rgb, width, pulseOffset, glowColor) {
            for (let i = 0; i < pts.length - 1; i++) {
                this.addLine(pts[i], pts[i + 1], `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.72)`, width || 2.4, glowColor ? 1 : 0);
            }
            if (typeof pulseOffset === 'number' && pts.length > 1) {
                const count = 2;
                for (let pIdx = 0; pIdx < count; pIdx++) {
                    const u = (pulseOffset + pIdx * 0.5) % 1;
                    const pos = u * (pts.length - 1);
                    const i0 = Math.floor(pos), f = pos - i0;
                    const a = pts[i0], b = pts[Math.min(i0 + 1, pts.length - 1)];
                    this.addDot(
                        [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f],
                        4.5, '#ffffff', `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.95)`
                    );
                }
            }
        }
    }

    // -------------------------------------------------------------------------
    // Articulated 3D Domain Models (Drone, Wheelchair, Rover, Car, Fleet, Lock, etc.)
    // -------------------------------------------------------------------------
    const Models = {
        drone(batch, cx, cy, cz, scale, yaw, rotorPhase, accentRgb) {
            const s = scale || 1;
            const rot = { rz: yaw || 0 };
            const place = (lx, ly, lz, sx, sy, sz, rx, ry, rz) => {
                const p = xformPt([lx * s, ly * s, lz * s], rot);
                return { tx: cx + p[0], ty: cy + p[1], tz: cz + p[2], sx: sx * s, sy: sy * s, sz: sz * s, rx: rx || 0, ry: ry || 0, rz: (rz || 0) + (yaw || 0) };
            };
            batch.addBox(place(0, 0, 0.04, 0.34, 0.20, 0.09), [226, 232, 240], { spec: 0.7 });
            batch.addSphere(place(0, 0, 0.10, 0.24, 0.17, 0.11), 10, 6, accentRgb || [56, 189, 248], { emissive: 0.3 });
            batch.addSphere(place(0.14, 0, -0.05, 0.11, 0.11, 0.11), 10, 6, [30, 41, 59], { spec: 0.8 });
            batch.addDot(xformPt([0.20 * s, 0, -0.05 * s], rot).map((v, k) => v + [cx, cy, cz][k]), 4 * s, '#22d3ee', 'rgba(34,211,238,0.65)');
            batch.addBox(place(0, 0.12, -0.11, 0.36, 0.025, 0.025), [100, 116, 139]);
            batch.addBox(place(0, -0.12, -0.11, 0.36, 0.025, 0.025), [100, 116, 139]);

            const armOffsets = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
            armOffsets.forEach(([sx, sy], idx) => {
                const ang = Math.atan2(sy, sx);
                batch.addBox(place(sx * 0.20, sy * 0.20, 0.04, 0.44, 0.04, 0.035, 0, 0, ang), [148, 163, 184]);
                batch.addCylinder(place(sx * 0.35, sy * 0.35, 0.075, 0.09, 0.09, 0.08), 0.5, 0.5, 10, [51, 65, 85], { spec: 0.6 });
                const bladeAng = rotorPhase * (idx % 2 === 0 ? 1 : -1) + idx;
                batch.addBox(place(sx * 0.35, sy * 0.35, 0.125, 0.32, 0.032, 0.012, 0, 0, bladeAng), [248, 250, 252], { emissive: 0.25 });
                batch.addTorus(place(sx * 0.35, sy * 0.35, 0.125, 0.17, 0.17, 0.17), 0.95, 0.08, 16, 6, accentRgb || [56, 189, 248], { alpha: 0.55, emissive: 0.7 });
            });
        },

        wheelchair(batch, cx, cy, cz, scale, yaw, accentRgb) {
            const s = scale || 1;
            const rot = { rz: yaw || 0 };
            const place = (lx, ly, lz, sx, sy, sz, rx, ry, rz) => {
                const p = xformPt([lx * s, ly * s, lz * s], rot);
                return { tx: cx + p[0], ty: cy + p[1], tz: cz + p[2], sx: sx * s, sy: sy * s, sz: sz * s, rx: rx || 0, ry: ry || 0, rz: (rz || 0) + (yaw || 0) };
            };
            batch.addBox(place(0, 0, 0.02, 0.28, 0.26, 0.05), [51, 65, 85]);
            batch.addBox(place(0.02, 0, 0.08, 0.24, 0.22, 0.06), accentRgb || [16, 185, 129], { spec: 0.5 });
            batch.addBox(place(-0.11, 0, 0.23, 0.05, 0.22, 0.26), [30, 41, 59]);
            batch.addBox(place(0.0, 0.13, 0.15, 0.24, 0.03, 0.03), [148, 163, 184]);
            batch.addBox(place(0.0, -0.13, 0.15, 0.24, 0.03, 0.03), [148, 163, 184]);
            [-0.16, 0.16].forEach(wy => {
                batch.addTorus(place(-0.04, wy, 0.02, 0.16, 0.16, 0.16, Math.PI / 2, 0, 0), 0.85, 0.16, 16, 8, [15, 23, 42]);
                batch.addTorus(place(-0.04, wy, 0.02, 0.12, 0.12, 0.12, Math.PI / 2, 0, 0), 0.85, 0.09, 14, 6, [203, 213, 225], { spec: 0.7 });
            });
            [-0.12, 0.12].forEach(wy => {
                batch.addTorus(place(0.16, wy, -0.06, 0.06, 0.06, 0.06, Math.PI / 2, 0, 0), 0.7, 0.25, 12, 6, [100, 116, 139]);
            });
            batch.addSphere(place(0.15, 0, 0.11, 0.07, 0.07, 0.07), 8, 6, [56, 189, 248], { emissive: 0.7 });
        },

        rover(batch, cx, cy, cz, scale, yaw, wheelRot, lidarSpin, bodyRgb) {
            const s = scale || 1;
            const rot = { rz: yaw || 0 };
            const place = (lx, ly, lz, sx, sy, sz, rx, ry, rz) => {
                const p = xformPt([lx * s, ly * s, lz * s], rot);
                return { tx: cx + p[0], ty: cy + p[1], tz: cz + p[2], sx: sx * s, sy: sy * s, sz: sz * s, rx: rx || 0, ry: ry || 0, rz: (rz || 0) + (yaw || 0) };
            };
            batch.addBox(place(0, 0, 0.06, 0.48, 0.28, 0.14), bodyRgb || [245, 158, 11], { spec: 0.6, subdiv: 2 });
            batch.addBox(place(0, 0, 0.16, 0.40, 0.24, 0.04), [30, 41, 59], { spec: 0.4 });
            batch.addBox(place(0.26, 0, 0.04, 0.05, 0.30, 0.08), [15, 23, 42]);
            batch.addCylinder(place(0.10, 0, 0.24, 0.04, 0.04, 0.12), 0.5, 0.5, 8, [148, 163, 184]);
            batch.addCylinder(place(0.10, 0, 0.32, 0.12, 0.12, 0.07), 0.5, 0.5, 12, [56, 189, 248], { emissive: 0.65 });
            [[0.18, 0.19], [0.18, -0.19], [-0.18, 0.19], [-0.18, -0.19]].forEach(([wx, wy]) => {
                batch.addCylinder(place(wx, wy, -0.02, 0.14, 0.09, 0.14, Math.PI / 2, 0, 0), 0.5, 0.5, 14, [15, 23, 42]);
                batch.addCylinder(place(wx, wy * 1.03, -0.02, 0.07, 0.095, 0.07, Math.PI / 2, wheelRot || 0, 0), 0.5, 0.5, 8, [251, 191, 36]);
            });
            for (let k = -3; k <= 3; k++) {
                const a = (yaw || 0) + (lidarSpin || 0) * 0.45 + k * 0.22;
                const origin = xformPt([0.10 * s, 0, 0.32 * s], rot).map((v, idx) => v + [cx, cy, cz][idx]);
                const tip = [origin[0] + Math.cos(a) * 0.72 * s, origin[1] + Math.sin(a) * 0.72 * s, origin[2] - 0.14 * s];
                batch.addLine(origin, tip, 'rgba(34,211,238,0.6)', 1.8, 1);
                batch.addDot(tip, 3.2 * s, '#22d3ee', 'rgba(34,211,238,0.45)');
            }
        },

        car(batch, cx, cy, cz, scale, yaw, bodyRgb, roofAccentRgb) {
            const s = scale || 1;
            const rot = { rz: yaw || 0 };
            const place = (lx, ly, lz, sx, sy, sz, rx, ry) => {
                const p = xformPt([lx * s, ly * s, lz * s], rot);
                return { tx: cx + p[0], ty: cy + p[1], tz: cz + p[2], sx: sx * s, sy: sy * s, sz: sz * s, rx: rx || 0, ry: ry || 0, rz: yaw || 0 };
            };
            batch.addBox(place(0, 0, 0.06, 0.52, 0.24, 0.11), bodyRgb || [56, 189, 248], { spec: 0.7, subdiv: 2 });
            batch.addBox(place(-0.02, 0, 0.175, 0.28, 0.19, 0.09), [15, 23, 42], { spec: 0.9 });
            batch.addCylinder(place(0.0, 0, 0.255, 0.08, 0.08, 0.045), 0.5, 0.5, 10, roofAccentRgb || [52, 211, 153], { emissive: 0.75 });
            batch.addDot(xformPt([0.26 * s, 0.08 * s, 0.06 * s], rot).map((v, k) => v + [cx, cy, cz][k]), 3 * s, '#fef08a');
            batch.addDot(xformPt([0.26 * s, -0.08 * s, 0.06 * s], rot).map((v, k) => v + [cx, cy, cz][k]), 3 * s, '#fef08a');
            [[0.16, 0.13], [0.16, -0.13], [-0.16, 0.13], [-0.16, -0.13]].forEach(([wx, wy]) => {
                batch.addCylinder(place(wx, wy, 0.0, 0.09, 0.05, 0.09, Math.PI / 2), 0.5, 0.5, 10, [15, 23, 42]);
            });
        },

        truck(batch, cx, cy, cz, scale, yaw, cargoRgb, cabRgb) {
            const s = scale || 1;
            const rot = { rz: yaw || 0 };
            const place = (lx, ly, lz, sx, sy, sz, rx) => {
                const p = xformPt([lx * s, ly * s, lz * s], rot);
                return { tx: cx + p[0], ty: cy + p[1], tz: cz + p[2], sx: sx * s, sy: sy * s, sz: sz * s, rx: rx || 0, rz: yaw || 0 };
            };
            batch.addBox(place(-0.12, 0, 0.15, 0.44, 0.24, 0.24), cargoRgb || [245, 158, 11], { spec: 0.45, subdiv: 2 });
            batch.addBox(place(0.22, 0, 0.11, 0.16, 0.22, 0.18), cabRgb || [226, 232, 240], { spec: 0.7 });
            batch.addBox(place(0.315, 0, 0.14, 0.02, 0.18, 0.07), [15, 23, 42], { spec: 0.9 });
            [[0.22, 0.13], [0.22, -0.13], [-0.04, 0.13], [-0.04, -0.13], [-0.24, 0.13], [-0.24, -0.13]].forEach(([wx, wy]) => {
                batch.addCylinder(place(wx, wy, 0.01, 0.08, 0.05, 0.08, Math.PI / 2), 0.5, 0.5, 10, [15, 23, 42]);
            });
        },

        cargoPlane(batch, cx, cy, cz, scale, yaw, bodyRgb) {
            const s = scale || 1;
            const rot = { rz: yaw || 0 };
            const place = (lx, ly, lz, sx, sy, sz, rx, ry, rz) => {
                const p = xformPt([lx * s, ly * s, lz * s], rot);
                return { tx: cx + p[0], ty: cy + p[1], tz: cz + p[2], sx: sx * s, sy: sy * s, sz: sz * s, rx: rx || 0, ry: ry || 0, rz: (rz || 0) + (yaw || 0) };
            };
            // Sleek fuselage + swept main wings + tail fin
            batch.addCylinder(place(0, 0, 0, 0.14, 0.14, 0.56, 0, Math.PI / 2), 0.42, 0.30, 12, bodyRgb || [226, 232, 240], { spec: 0.8 });
            batch.addBox(place(-0.02, 0, 0.01, 0.16, 0.68, 0.03, 0, 0, 0.15), [56, 189, 248], { spec: 0.7 });
            batch.addBox(place(-0.24, 0, 0.11, 0.10, 0.03, 0.16, 0, 0.25), [245, 158, 11], { emissive: 0.4 });
        },

        padlock(batch, cx, cy, cz, scale, yaw, rgb, ringRgb) {
            const s = scale || 1;
            const rot = { rz: yaw || 0 };
            const place = (lx, ly, lz, sx, sy, sz, rx, ry) => {
                const p = xformPt([lx * s, ly * s, lz * s], rot);
                return { tx: cx + p[0], ty: cy + p[1], tz: cz + p[2], sx: sx * s, sy: sy * s, sz: sz * s, rx: rx || 0, ry: ry || 0, rz: yaw || 0 };
            };
            batch.addBox(place(0, 0, 0.0, 0.46, 0.24, 0.40), rgb || [16, 185, 129], { spec: 0.8, subdiv: 3 });
            batch.addCylinder(place(0, 0.148, 0.02, 0.11, 0.11, 0.03, Math.PI / 2), 0.5, 0.5, 12, [248, 250, 252], { emissive: 0.85 });
            batch.addCylinder(place(0, -0.148, 0.02, 0.11, 0.11, 0.03, Math.PI / 2), 0.5, 0.5, 12, [248, 250, 252], { emissive: 0.85 });
            batch.addTorus(place(0, 0, 0.25, 0.17, 0.17, 0.17, Math.PI / 2), 0.9, 0.24, 16, 8, [226, 232, 240], { spec: 0.9 });
            if (ringRgb) {
                batch.addTorus(place(0, 0, 0.05, 0.52, 0.52, 0.52, 0.35, 0.25), 0.92, 0.05, 22, 6, ringRgb, { emissive: 0.75, alpha: 0.78 });
            }
        },

        phone(batch, cx, cy, cz, scale, yaw, tiltX, bodyRgb, screenDrawFn) {
            const s = scale || 1;
            batch.addGlassCard({
                tx: cx, ty: cy, tz: cz,
                w: 0.48 * s, h: 0.84 * s,
                thickness: 0.065 * s,
                rx: tiltX || -0.12, rz: yaw || 0,
                accent: bodyRgb || [56, 189, 248],
                bg: [10, 16, 30]
            }, (c, cw, ch) => {
                // Sleek phone speaker notch + bottom bar + custom app graphic
                c.fillStyle = 'rgba(255,255,255,0.22)';
                c.beginPath();
                c.roundRect(-cw * 0.16, -ch * 0.44, cw * 0.32, 3, 2);
                c.roundRect(-cw * 0.22, ch * 0.43, cw * 0.44, 3, 2);
                c.fill();
                if (screenDrawFn) screenDrawFn(c, cw * 0.84, ch * 0.74);
            });
        },

        microphone(batch, cx, cy, cz, scale, yaw, rgb, meshRgb) {
            const s = scale || 1;
            const place = (lx, ly, lz, sx, sy, sz) => {
                const p = xformPt([lx * s, ly * s, lz * s], { rz: yaw || 0 });
                return { tx: cx + p[0], ty: cy + p[1], tz: cz + p[2], sx: sx * s, sy: sy * s, sz: sz * s, rz: yaw || 0 };
            };
            batch.addCylinder(place(0, 0, -0.22, 0.34, 0.34, 0.05), 0.45, 0.5, 14, [30, 41, 59], { spec: 0.7 });
            batch.addCylinder(place(0, 0, -0.08, 0.06, 0.06, 0.24), 0.5, 0.5, 10, [148, 163, 184], { spec: 0.8 });
            batch.addCylinder(place(0, 0, 0.14, 0.18, 0.18, 0.24), 0.5, 0.46, 14, rgb || [234, 179, 8], { spec: 0.7 });
            batch.addSphere(place(0, 0, 0.32, 0.22, 0.22, 0.24), 12, 8, meshRgb || [253, 224, 71], { spec: 0.9, emissive: 0.35 });
        },

        cinemaCamera(batch, cx, cy, cz, scale, yaw, rgb, lensRgb) {
            const s = scale || 1;
            const rot = { rz: yaw || 0 };
            const place = (lx, ly, lz, sx, sy, sz, rx, ry) => {
                const p = xformPt([lx * s, ly * s, lz * s], rot);
                return { tx: cx + p[0], ty: cy + p[1], tz: cz + p[2], sx: sx * s, sy: sy * s, sz: sz * s, rx: rx || 0, ry: ry || 0, rz: yaw || 0 };
            };
            batch.addBox(place(0, 0, 0.04, 0.36, 0.20, 0.22), rgb || [30, 41, 59], { spec: 0.6, subdiv: 2 });
            batch.addCylinder(place(-0.11, 0, 0.27, 0.20, 0.20, 0.06, Math.PI / 2), 0.5, 0.5, 14, [234, 179, 8], { spec: 0.7 });
            batch.addCylinder(place(0.11, 0, 0.27, 0.20, 0.20, 0.06, Math.PI / 2), 0.5, 0.5, 14, [234, 179, 8], { spec: 0.7 });
            batch.addCylinder(place(0.25, 0, 0.04, 0.16, 0.16, 0.14, 0, Math.PI / 2), 0.42, 0.52, 12, lensRgb || [56, 189, 248], { spec: 0.85 });
            batch.addBox(place(0.36, 0, 0.04, 0.07, 0.22, 0.18), [15, 23, 42]);
        },

        serverRack(batch, cx, cy, cz, scale, yaw, rgb, ledRgb, phase) {
            const s = scale || 1;
            const rot = { rz: yaw || 0 };
            const place = (lx, ly, lz, sx, sy, sz) => {
                const p = xformPt([lx * s, ly * s, lz * s], rot);
                return { tx: cx + p[0], ty: cy + p[1], tz: cz + p[2], sx: sx * s, sy: sy * s, sz: sz * s, rz: yaw || 0 };
            };
            batch.addBox(place(0, 0, 0, 0.44, 0.40, 0.68), [22, 32, 52], { spec: 0.8, subdiv: 4 });
            batch.addBox(place(0, 0, 0.37, 0.46, 0.42, 0.04), rgb || [16, 185, 129], { emissive: 0.65, subdiv: 2 });
            // Cleanly offset horizontal blades on front & back
            for (let bIdx = 0; bIdx < 3; bIdx++) {
                const active = ((Math.floor((phase || 0) * 2) + bIdx) % 3) === 0;
                const lz = -0.18 + bIdx * 0.18;
                const led = ledRgb || [16, 185, 129];
                batch.addBox(place(0, -0.222, lz, 0.32, 0.024, 0.055), active ? led : [71, 85, 105], { emissive: active ? 0.85 : 0.2, subdiv: 2 });
                batch.addBox(place(0, 0.222, lz, 0.32, 0.024, 0.055), active ? led : [71, 85, 105], { emissive: active ? 0.85 : 0.2, subdiv: 2 });
            }
        }
    };

    // -------------------------------------------------------------------------
    // 3D Camera Projection, Lighting & Depth-Sorted Hybrid Renderer
    // -------------------------------------------------------------------------
    function projectPt(p, cam) {
        const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
        const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
        const xr = p[0] * cy - p[1] * sy;
        const yr = p[0] * sy + p[1] * cy;
        const zr = yr * sp + p[2] * cp;
        const depth = yr * cp - p[2] * sp;
        const persp = 6.4 / (6.4 + depth * 0.62);
        return {
            sx: cam.w * 0.5 + xr * cam.scale * persp,
            sy: cam.h * 0.53 - zr * cam.scale * persp,
            depth,
            persp
        };
    }

    const LIGHT_DIR = norm3([0.52, -0.68, 0.85]);

    function renderBatch(ctx, batch, cam) {
        const drawList = [];

        // 1. Shade 3D Mesh Triangles
        for (let i = 0; i < batch.tris.length; i++) {
            const t = batch.tris[i];
            const pa = projectPt(t.a, cam), pb = projectPt(t.b, cam), pc = projectPt(t.c, cam);
            const depth = (pa.depth + pb.depth + pc.depth) / 3;
            const n = norm3(cross3(sub3(t.b, t.a), sub3(t.c, t.a)));
            const diff = Math.max(0, dot3(n, LIGHT_DIR));
            const halfV = norm3([LIGHT_DIR[0] + 0.1, LIGHT_DIR[1] - 0.8, LIGHT_DIR[2] + 0.45]);
            const spec = Math.pow(Math.max(0, dot3(n, halfV)), 14) * (t.o.spec ?? 0.35);
            const em = t.o.emissive ?? 0;
            const shade = Math.min(1.42, 0.32 + diff * 0.68 + em * 0.52);
            const r = Math.min(255, Math.round(t.rgb[0] * shade + 255 * spec * 0.45));
            const g = Math.min(255, Math.round(t.rgb[1] * shade + 255 * spec * 0.45));
            const b = Math.min(255, Math.round(t.rgb[2] * shade + 255 * spec * 0.45));
            drawList.push({
                kind: 'tri',
                depth,
                pts: [pa, pb, pc],
                fill: `rgba(${r},${g},${b},${t.o.alpha ?? 1})`,
                edge: t.o.wire || (t.o.alpha && t.o.alpha < 0.9 ? `rgba(${r},${g},${b},0.4)` : null)
            });
        }

        // 2. Project 3D Curves/Lines & Glowing Pulses
        for (let i = 0; i < batch.lines.length; i++) {
            const l = batch.lines[i];
            const pa = projectPt(l.a, cam), pb = projectPt(l.b, cam);
            drawList.push({ kind: 'line', depth: (pa.depth + pb.depth) / 2 - 0.015, pa, pb, color: l.color, width: l.width, glow: l.glow });
        }

        for (let i = 0; i < batch.dots.length; i++) {
            const d = batch.dots[i];
            const p = projectPt(d.p, cam);
            drawList.push({ kind: 'dot', depth: p.depth - 0.025, p, r: d.r * p.persp, color: d.color, glow: d.glow });
        }

        // 3. Project Extruded 3D Glass Cards (with local affine tangent frame!)
        for (let i = 0; i < batch.cards.length; i++) {
            const cd = batch.cards[i];
            const rot = { rx: cd.rx, ry: cd.ry, rz: cd.rz };
            const uW = rotVec([1, 0, 0], rot);
            const vW = rotVec([0, 0, -1], rot); // local Y downwards in 2D
            const nW = rotVec([0, -1, 0], rot);
            const hw = cd.w * 0.5, hh = cd.h * 0.5, ht = cd.thickness * 0.5;
            const addVec = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
            const C = [cd.tx, cd.ty, cd.tz];
            const Cf = addVec(C, nW, ht);
            const Cb = addVec(C, nW, -ht);

            const corner = (base, su, sv) => addVec(addVec(base, uW, su * hw), vW, sv * hh);
            const F = [corner(Cf, -1, -1), corner(Cf, 1, -1), corner(Cf, 1, 1), corner(Cf, -1, 1)].map(p => projectPt(p, cam));
            const B = [corner(Cb, -1, -1), corner(Cb, 1, -1), corner(Cb, 1, 1), corner(Cb, -1, 1)].map(p => projectPt(p, cam));

            const Oc = projectPt(Cf, cam);
            const Ob = projectPt(Cb, cam);
            const Pu = projectPt(addVec(Cf, uW, hw), cam);
            const Pv = projectPt(addVec(Cf, vW, hh), cam);
            const O_c = projectPt(C, cam);

            drawList.push({
                kind: 'card',
                depth: O_c.depth,
                cd, F, B, Oc, Ob, Pu, Pv
            });
        }

        // Sort strictly back-to-front
        drawList.sort((a, b) => b.depth - a.depth);

        // Rasterize
        for (let i = 0; i < drawList.length; i++) {
            const item = drawList[i];
            if (item.kind === 'tri') {
                const [pa, pb, pc] = item.pts;
                ctx.beginPath();
                ctx.moveTo(pa.sx, pa.sy);
                ctx.lineTo(pb.sx, pb.sy);
                ctx.lineTo(pc.sx, pc.sy);
                ctx.closePath();
                ctx.fillStyle = item.fill;
                ctx.fill();
                if (item.edge) {
                    ctx.strokeStyle = item.edge;
                    ctx.lineWidth = 0.75;
                    ctx.stroke();
                }
            } else if (item.kind === 'line') {
                ctx.save();
                if (item.glow) {
                    ctx.shadowColor = item.color;
                    ctx.shadowBlur = 8;
                }
                ctx.beginPath();
                ctx.moveTo(item.pa.sx, item.pa.sy);
                ctx.lineTo(item.pb.sx, item.pb.sy);
                ctx.strokeStyle = item.color;
                ctx.lineWidth = item.width;
                ctx.lineCap = 'round';
                ctx.stroke();
                ctx.restore();
            } else if (item.kind === 'dot') {
                ctx.save();
                if (item.glow) {
                    const g = ctx.createRadialGradient(item.p.sx, item.p.sy, 0.5, item.p.sx, item.p.sy, item.r * 2.5);
                    g.addColorStop(0, '#ffffff');
                    g.addColorStop(0.35, item.glow);
                    g.addColorStop(1, 'rgba(0,0,0,0)');
                    ctx.fillStyle = g;
                    ctx.beginPath();
                    ctx.arc(item.p.sx, item.p.sy, item.r * 2.5, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.beginPath();
                ctx.arc(item.p.sx, item.p.sy, Math.max(1.8, item.r), 0, Math.PI * 2);
                ctx.fillStyle = item.color;
                ctx.fill();
                ctx.restore();
            } else if (item.kind === 'card') {
                drawGlassCardItem(ctx, item);
            }
        }
    }

    function polySignedArea(pts) {
        let s = 0;
        for (let i = 0; i < pts.length; i++) {
            const p = pts[i], q = pts[(i + 1) % pts.length];
            s += (p.sx * q.sy - q.sx * p.sy);
        }
        return s * 0.5;
    }

    function drawGlassCardItem(ctx, item) {
        const { cd, Oc, Ob, Pu, Pv } = item;
        const det = (Pu.sx - Oc.sx) * (Pv.sy - Oc.sy) - (Pu.sy - Oc.sy) * (Pv.sx - Oc.sx);
        const frontFacing = det >= 0;
        const ac = cd.accent;

        // Compute affine tangent projection in local card units [-50..50] x [-hh..hh]
        const cw = 100;
        const ch = 100 * (cd.h / cd.w);
        const halfW = cw * 0.5, halfH = ch * 0.5;
        const origin = frontFacing ? Oc : Ob;
        const backOrigin = frontFacing ? Ob : Oc;
        // On back side, flip horizontal basis so transparent glass hologram stays readable!
        const duX = ((Pu.sx - Oc.sx) / halfW) * (frontFacing ? 1 : -1);
        const duY = ((Pu.sy - Oc.sy) / halfW) * (frontFacing ? 1 : -1);
        const dvX = (Pv.sx - Oc.sx) / halfH;
        const dvY = (Pv.sy - Oc.sy) / halfH;

        // Smooth rounded 3D bevel extrusion slices from back cap to front cap
        for (let step = 0; step < 3; step++) {
            const f = step / 3;
            const ox = backOrigin.sx + (origin.sx - backOrigin.sx) * f;
            const oy = backOrigin.sy + (origin.sy - backOrigin.sy) * f;
            ctx.save();
            ctx.transform(duX, duY, dvX, dvY, ox, oy);
            ctx.beginPath();
            ctx.roundRect(-halfW, -halfH, cw, ch, 10);
            ctx.fillStyle = `rgba(${Math.round(ac[0] * 0.35)},${Math.round(ac[1] * 0.35)},${Math.round(ac[2] * 0.35)},0.72)`;
            ctx.fill();
            ctx.lineWidth = 1.4;
            ctx.strokeStyle = rgba(ac, 0.40);
            ctx.stroke();
            ctx.restore();
        }

        ctx.save();
        ctx.transform(duX, duY, dvX, dvY, origin.sx, origin.sy);

        // Translucent Dark Glass Plate with Luminous Rim
        ctx.beginPath();
        ctx.roundRect(-halfW, -halfH, cw, ch, 10);
        const grad = ctx.createLinearGradient(-halfW, -halfH, halfW, halfH);
        grad.addColorStop(0, `rgba(${cd.bg[0] + 10},${cd.bg[1] + 16},${cd.bg[2] + 28},0.88)`);
        grad.addColorStop(1, `rgba(${cd.bg[0]},${cd.bg[1]},${cd.bg[2]},0.84)`);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = 2.0;
        ctx.strokeStyle = rgba(ac, frontFacing ? 0.88 : 0.45);
        ctx.stroke();

        // Top subtle specular sheen bar
        ctx.fillStyle = rgba(ac, 0.14);
        ctx.beginPath();
        ctx.roundRect(-halfW + 5, -halfH + 4, cw - 10, 5, 3);
        ctx.fill();

        if (!frontFacing) ctx.globalAlpha = 0.68;
        if (cd.drawFn) {
            cd.drawFn(ctx, cw, ch);
        }
        ctx.restore();
    }

    global.Scene3DCore = {
        norm3, sub3, cross3, dot3, rotVec, xformPt,
        MeshBatch,
        Models,
        Icons,
        projectPt,
        renderBatch
    };
})(window);
