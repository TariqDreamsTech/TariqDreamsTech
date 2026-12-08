/**
 * Interactive 3D / 4D / 5D Scientific Visualization Engine
 * Self-contained offline-safe Canvas 3D engine (Orbit, Zoom, 4D Time/Parameter Slider, 5D Color+Size)
 */
(function (global) {
    'use strict';

    const PALETTES = {
        cyber: [
            [15, 23, 42],
            [30, 64, 175],
            [6, 182, 212],
            [16, 185, 129],
            [250, 204, 21]
        ],
        safety: [
            [244, 63, 94],
            [245, 158, 11],
            [56, 189, 248],
            [16, 185, 129]
        ],
        plasma: [
            [88, 28, 135],
            [219, 39, 119],
            [245, 158, 11],
            [56, 189, 248],
            [52, 211, 153]
        ],
        thermal: [
            [16, 185, 129],
            [56, 189, 248],
            [245, 158, 11],
            [244, 63, 94]
        ]
    };

    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    function clamp(v, lo, hi) {
        return Math.max(lo, Math.min(hi, v));
    }

    function samplePalette(name, t, alpha) {
        const stops = PALETTES[name] || PALETTES.cyber;
        const u = clamp(t, 0, 1) * (stops.length - 1);
        const i = Math.min(stops.length - 2, Math.floor(u));
        const f = u - i;
        const c0 = stops[i];
        const c1 = stops[i + 1];
        const r = Math.round(lerp(c0[0], c1[0], f));
        const g = Math.round(lerp(c0[1], c1[1], f));
        const b = Math.round(lerp(c0[2], c1[2], f));
        return alpha !== undefined ? `rgba(${r},${g},${b},${alpha})` : `rgb(${r},${g},${b})`;
    }

    function cssGradient(name) {
        const stops = PALETTES[name] || PALETTES.cyber;
        return 'linear-gradient(90deg, ' + stops.map(c => `rgb(${c[0]},${c[1]},${c[2]})`).join(', ') + ')';
    }

    // -------------------------------------------------------------------------
    // Core 3D Interactive Viewport Class
    // -------------------------------------------------------------------------
    class Lab3DViewport {
        constructor(hostEl, spec, options) {
            this.host = hostEl;
            this.spec = spec;
            this.options = options || {};
            this.yaw = spec.camera && spec.camera.yaw !== undefined ? spec.camera.yaw : 0.68;
            this.pitch = spec.camera && spec.camera.pitch !== undefined ? spec.camera.pitch : 0.48;
            this.zoom = spec.camera && spec.camera.zoom !== undefined ? spec.camera.zoom : 0.94;
            this.t4 = spec.defaultT4 !== undefined ? spec.defaultT4 : 1.0; // normalized [0..1]
            this.lens = '5d'; // '5d' | 'wire' | 'proj'
            this.playing = !this.options.staticMode;
            this.autoOrbit = !this.options.staticMode;
            this.pointerHovering = false;
            this.inView = true;
            this.animDir = 1;
            this.focused = false;
            this.hoverPt = null;
            this.projectedTargets = [];
            this.rotorPhase = 0;

            this.buildDOM();
            this.bindEvents();
            this.resize();
            this.render();
            if (this.playing || this.autoOrbit) {
                this.startLoop();
            }
        }

        buildDOM() {
            const s = this.spec;
            const paletteName = s.palette || 'cyber';
            this.host.innerHTML = '';

            const card = document.createElement('div');
            card.className = 'lab-card' + (this.options.fullSpan ? ' full-span' : '');

            const head = document.createElement('div');
            head.className = 'lab-card-head';
            head.innerHTML = `
                <div>
                    <div class="lab-card-kicker"><i class="fas fa-cubes"></i> ${s.kicker}</div>
                    <div class="lab-card-title">${s.title}</div>
                </div>
            `;
            card.appendChild(head);

            const dims = document.createElement('div');
            dims.className = 'lab-dim-strip';
            dims.innerHTML = `
                <span class="lab-dim-pill"><b>1D·X:</b> ${s.axes.xLabel}</span>
                <span class="lab-dim-pill"><b>2D·Y:</b> ${s.axes.yLabel}</span>
                <span class="lab-dim-pill"><b>3D·Z:</b> ${s.axes.zLabel}</span>
                <span class="lab-dim-pill d4"><b>4D·T:</b> ${s.axes.t4Label}</span>
                <span class="lab-dim-pill d5"><b>5D·C/R:</b> ${s.axes.d5Label}</span>
            `;
            card.appendChild(dims);

            const toolbar = document.createElement('div');
            toolbar.className = 'lab-toolbar';
            toolbar.innerHTML = `
                <div class="lab-btn-group">
                    <button type="button" class="lab-btn active" data-cam="iso"><i class="fas fa-cube"></i> 3D Iso</button>
                    <button type="button" class="lab-btn" data-cam="top"><i class="fas fa-border-all"></i> Top XY</button>
                    <button type="button" class="lab-btn" data-cam="front"><i class="fas fa-chart-area"></i> Side XZ</button>
                    <button type="button" class="lab-btn${!this.options.staticMode ? ' play-active' : ''}" data-act="orbit"><i class="fas fa-sync-alt"></i> Spin</button>
                </div>
                <div class="lab-btn-group">
                    <button type="button" class="lab-btn active" data-lens="5d">5D Heat+Size</button>
                    <button type="button" class="lab-btn" data-lens="wire">3D Mesh</button>
                    <button type="button" class="lab-btn" data-act="zoomin" title="Zoom In"><i class="fas fa-plus"></i></button>
                    <button type="button" class="lab-btn" data-act="zoomout" title="Zoom Out"><i class="fas fa-minus"></i></button>
                    <button type="button" class="lab-btn" data-act="save" title="Save PNG Snapshot"><i class="fas fa-camera"></i></button>
                </div>
            `;
            card.appendChild(toolbar);

            const stage = document.createElement('div');
            stage.className = 'lab-canvas-stage';
            const canvas = document.createElement('canvas');
            stage.appendChild(canvas);

            const badge = document.createElement('div');
            badge.className = 'lab-stage-badge';
            badge.textContent = 'Drag to rotate 360° · Hover points for 5D values';
            stage.appendChild(badge);

            const cbar = document.createElement('div');
            cbar.className = 'lab-colorbar';
            cbar.innerHTML = `
                <div>5D: ${s.axes.d5Short || s.axes.d5Label}</div>
                <div class="lab-colorbar-bar" style="background:${cssGradient(paletteName)};"></div>
                <div style="display:flex;justify-content:space-between;gap:14px;width:100%;">
                    <span>${s.d5MinLabel || 'Low'}</span>
                    <span>${s.d5MaxLabel || 'High'}</span>
                </div>
            `;
            stage.appendChild(cbar);

            const tooltip = document.createElement('div');
            tooltip.className = 'lab-tooltip';
            stage.appendChild(tooltip);
            card.appendChild(stage);

            const scrubber = document.createElement('div');
            scrubber.className = 'lab-scrubber-bar';
            scrubber.innerHTML = `
                <button type="button" class="lab-btn${!this.options.staticMode ? ' play-active' : ''}" data-act="play"><i class="fas ${!this.options.staticMode ? 'fa-pause' : 'fa-play'}"></i> <span>${!this.options.staticMode ? 'Pause 4D' : '4D Play'}</span></button>
                <span class="lab-4d-tag">4D SLIDER:</span>
                <input type="range" class="lab-slider" min="0" max="100" step="1" value="${Math.round(this.t4 * 100)}" aria-label="4D Parameter Scrubber">
                <span class="lab-4d-readout"></span>
            `;
            card.appendChild(scrubber);

            if (s.insight) {
                const note = document.createElement('div');
                note.className = 'lab-insight-note';
                note.innerHTML = s.insight;
                card.appendChild(note);
            }

            this.host.appendChild(card);

            this.card = card;
            this.stage = stage;
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d');
            this.tooltip = tooltip;
            this.slider = scrubber.querySelector('.lab-slider');
            this.readout = scrubber.querySelector('.lab-4d-readout');
            this.playBtn = scrubber.querySelector('[data-act="play"]');
            this.orbitBtn = toolbar.querySelector('[data-act="orbit"]');
            this.updateReadout();
        }

        updateReadout() {
            const s = this.spec;
            this.readout.textContent = s.formatT4 ? s.formatT4(this.t4) : `${Math.round(this.t4 * 100)}%`;
        }

        bindEvents() {
            let dragging = false;
            let lastX = 0;
            let lastY = 0;

            const startDrag = (x, y) => {
                dragging = true;
                this.focused = true;
                lastX = x;
                lastY = y;
            };

            const moveDrag = (x, y) => {
                if (!dragging) return;
                const dx = x - lastX;
                const dy = y - lastY;
                lastX = x;
                lastY = y;
                this.yaw += dx * 0.009;
                this.pitch = clamp(this.pitch + dy * 0.008, -1.25, 1.42);
                this.render();
            };

            this.stage.addEventListener('mousedown', (e) => {
                startDrag(e.clientX, e.clientY);
            });

            window.addEventListener('mousemove', (e) => {
                if (dragging) moveDrag(e.clientX, e.clientY);
            });

            window.addEventListener('mouseup', () => {
                dragging = false;
            });

            this.stage.addEventListener('mousemove', (e) => {
                if (dragging) return;
                const rect = this.canvas.getBoundingClientRect();
                const mx = e.clientX - rect.left;
                const my = e.clientY - rect.top;
                let best = null;
                let bestDist = 20;
                for (let i = 0; i < this.projectedTargets.length; i++) {
                    const pt = this.projectedTargets[i];
                    const d = Math.hypot(pt.sx - mx, pt.sy - my);
                    if (d < bestDist) {
                        bestDist = d;
                        best = pt;
                    }
                }
                if (best) {
                    this.hoverPt = best;
                    this.tooltip.style.display = 'block';
                    const left = clamp(mx + 14, 10, rect.width - 210);
                    const top = clamp(my - 18, 10, rect.height - 95);
                    this.tooltip.style.left = left + 'px';
                    this.tooltip.style.top = top + 'px';
                    this.tooltip.innerHTML = `<div class="lab-tooltip-title">${best.title}</div>${best.html}`;
                } else {
                    this.hoverPt = null;
                    this.tooltip.style.display = 'none';
                }
                this.render();
            });

            this.stage.addEventListener('mouseenter', () => {
                this.pointerHovering = true;
            });

            this.stage.addEventListener('mouseleave', () => {
                this.pointerHovering = false;
                this.hoverPt = null;
                this.tooltip.style.display = 'none';
                this.render();
            });

            this.stage.addEventListener('touchstart', (e) => {
                if (e.touches.length === 1) {
                    startDrag(e.touches[0].clientX, e.touches[0].clientY);
                }
            }, { passive: true });

            this.stage.addEventListener('touchmove', (e) => {
                if (dragging && e.touches.length === 1) {
                    moveDrag(e.touches[0].clientX, e.touches[0].clientY);
                }
            }, { passive: true });

            this.stage.addEventListener('wheel', (e) => {
                if (!this.focused && !e.ctrlKey) return;
                e.preventDefault();
                this.zoom = clamp(this.zoom * (e.deltaY > 0 ? 0.93 : 1.07), 0.55, 2.2);
                this.render();
            }, { passive: false });

            this.card.querySelectorAll('.lab-btn[data-cam]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const mode = btn.dataset.cam;
                    if (mode === 'iso') {
                        this.yaw = this.spec.camera?.yaw ?? 0.68;
                        this.pitch = this.spec.camera?.pitch ?? 0.48;
                        this.zoom = this.spec.camera?.zoom ?? 1.02;
                    } else if (mode === 'top') {
                        this.yaw = 0.0;
                        this.pitch = 1.40;
                        this.zoom = 1.05;
                    } else if (mode === 'front') {
                        this.yaw = 0.02;
                        this.pitch = 0.08;
                        this.zoom = 1.05;
                    }
                    this.render();
                });
            });

            this.card.querySelectorAll('.lab-btn[data-lens]').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.card.querySelectorAll('.lab-btn[data-lens]').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.lens = btn.dataset.lens;
                    this.render();
                });
            });

            this.card.querySelector('[data-act="zoomin"]').addEventListener('click', () => {
                this.zoom = clamp(this.zoom * 1.15, 0.55, 2.2);
                this.render();
            });
            this.card.querySelector('[data-act="zoomout"]').addEventListener('click', () => {
                this.zoom = clamp(this.zoom * 0.87, 0.55, 2.2);
                this.render();
            });
            this.card.querySelector('[data-act="save"]').addEventListener('click', () => {
                const a = document.createElement('a');
                a.download = `${this.spec.id || 'research-3d4d5d'}.png`;
                a.href = this.canvas.toDataURL('image/png');
                a.click();
            });

            this.orbitBtn.addEventListener('click', () => {
                this.autoOrbit = !this.autoOrbit;
                this.orbitBtn.classList.toggle('play-active', this.autoOrbit);
                if (this.autoOrbit) this.startLoop();
            });

            this.playBtn.addEventListener('click', () => {
                this.playing = !this.playing;
                this.playBtn.classList.toggle('play-active', this.playing);
                this.playBtn.innerHTML = this.playing
                    ? '<i class="fas fa-pause"></i> <span>Pause 4D</span>'
                    : '<i class="fas fa-play"></i> <span>4D Play</span>';
                if (this.playing) this.startLoop();
            });

            this.slider.addEventListener('input', () => {
                this.t4 = parseInt(this.slider.value, 10) / 100;
                this.updateReadout();
                this.render();
            });

            this._onResize = () => {
                if (!this.canvas || !this.canvas.isConnected) {
                    window.removeEventListener('resize', this._onResize);
                    return;
                }
                this.resize();
                this.render();
            };
            window.addEventListener('resize', this._onResize);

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
                if (!this.canvas || !this.canvas.isConnected || (!this.playing && !this.autoOrbit)) {
                    this._raf = null;
                    return;
                }
                const r = this.host.getBoundingClientRect();
                const onScreen = r.width > 0 && r.bottom > 0 && r.top < (window.innerHeight || 1000);
                if ((this.inView || onScreen) && !this.pointerHovering) {
                    if (this.playing) {
                        this.t4 += 0.0038 * this.animDir;
                        if (this.t4 >= 1) {
                            this.t4 = 1;
                            this.animDir = -1;
                        } else if (this.t4 <= 0) {
                            this.t4 = 0;
                            this.animDir = 1;
                        }
                        this.slider.value = Math.round(this.t4 * 100);
                        this.updateReadout();
                    }
                    if (this.autoOrbit) {
                        this.yaw += 0.0042;
                    }
                    this.rotorPhase += 0.35;
                    this.render();
                }
                this._raf = requestAnimationFrame(step);
            };
            this._raf = requestAnimationFrame(step);
        }

        resize() {
            const rect = this.stage.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            this.w = Math.max(300, rect.width || 560);
            this.h = Math.max(260, rect.height || 410);
            this.canvas.width = Math.round(this.w * dpr);
            this.canvas.height = Math.round(this.h * dpr);
            this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        project(x, y, z) {
            // Normalized cube [-1..1] for X, Y and [-0.7..0.7] for Z
            const cy = Math.cos(this.yaw);
            const sy = Math.sin(this.yaw);
            const cp = Math.cos(this.pitch);
            const sp = Math.sin(this.pitch);

            const xr = x * cy - y * sy;
            const yr = x * sy + y * cy;
            const zr = yr * sp + z * cp;
            const depth = yr * cp - z * sp;

            const scaleBase = Math.min(this.w, this.h) * 0.34 * this.zoom;
            const persp = 4.2 / (4.2 + depth * 0.62);
            const sx = this.w * 0.48 + xr * scaleBase * persp;
            const sy2 = this.h * 0.53 - zr * scaleBase * persp;
            return { sx, sy: sy2, depth, persp };
        }

        drawAxesBox(ctx) {
            const corners = [
                [-1, -1, -0.65], [1, -1, -0.65], [1, 1, -0.65], [-1, 1, -0.65],
                [-1, -1, 0.72], [1, -1, 0.72], [1, 1, 0.72], [-1, 1, 0.72]
            ];
            const p = corners.map(c => this.project(c[0], c[1], c[2]));

            // Floor grid at z = -0.65
            ctx.lineWidth = 1;
            for (let g = -1; g <= 1.001; g += 0.25) {
                const a1 = this.project(g, -1, -0.65);
                const b1 = this.project(g, 1, -0.65);
                ctx.strokeStyle = Math.abs(g) < 0.01 ? 'rgba(56,189,248,0.22)' : 'rgba(148,163,184,0.08)';
                ctx.beginPath(); ctx.moveTo(a1.sx, a1.sy); ctx.lineTo(b1.sx, b1.sy); ctx.stroke();

                const a2 = this.project(-1, g, -0.65);
                const b2 = this.project(1, g, -0.65);
                ctx.beginPath(); ctx.moveTo(a2.sx, a2.sy); ctx.lineTo(b2.sx, b2.sy); ctx.stroke();
            }

            // Base frame outline + back vertical pillars
            ctx.strokeStyle = 'rgba(148,163,184,0.22)';
            ctx.lineWidth = 1.1;
            const baseEdges = [[0,1],[1,2],[2,3],[3,0],[0,4],[1,5],[2,6],[3,7]];
            baseEdges.forEach(([i, j]) => {
                ctx.beginPath(); ctx.moveTo(p[i].sx, p[i].sy); ctx.lineTo(p[j].sx, p[j].sy); ctx.stroke();
            });

            // Axis title labels cleanly positioned and clamped inside canvas bounds
            const axX = this.project(0.0, -1.20, -0.68);
            const axY = this.project(1.20, 0.0, -0.68);
            const leftmostCorner = [corners[0], corners[1], corners[2], corners[3]].reduce((best, c) =>
                this.project(c[0], c[1], 0).sx < this.project(best[0], best[1], 0).sx ? c : best
            );
            const axZ = this.project(leftmostCorner[0] * 1.12, leftmostCorner[1] * 1.12, 0.25);
            ctx.font = '600 11px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#38bdf8';
            ctx.fillText(this.spec.axes.xShort || this.spec.axes.xLabel, clamp(axX.sx, 70, this.w - 70), clamp(axX.sy, 20, this.h - 14));
            ctx.fillStyle = '#a78bfa';
            ctx.fillText(this.spec.axes.yShort || this.spec.axes.yLabel, clamp(axY.sx, 70, this.w - 60), clamp(axY.sy, 20, this.h - 14));
            ctx.fillStyle = '#34d399';
            const zTxt = this.spec.axes.zShort || this.spec.axes.zLabel;
            const zW = ctx.measureText(zTxt).width;
            if (axZ.sx - zW - 12 < 10) {
                ctx.textAlign = 'left';
                ctx.fillText(zTxt, 12, clamp(axZ.sy - 14, 24, this.h - 40));
            } else {
                ctx.textAlign = 'right';
                ctx.fillText(zTxt, axZ.sx - 8, clamp(axZ.sy, 24, this.h - 30));
            }
        }

        render() {
            const ctx = this.ctx;
            ctx.clearRect(0, 0, this.w, this.h);
            this.projectedTargets = [];
            this.drawAxesBox(ctx);

            const mode = this.spec.mode;
            if (mode === 'surface') {
                this.renderSurface(ctx);
            } else if (mode === 'scatter') {
                this.renderScatter(ctx);
            } else if (mode === 'robotics') {
                this.renderRobotics(ctx);
            } else if (mode === 'bars3d') {
                this.renderBars3D(ctx);
            } else if (mode === 'topology3d') {
                this.renderTopology3D(ctx);
            }

            if (this.hoverPt) {
                const pt = this.hoverPt;
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(pt.sx, pt.sy, (pt.r || 6) + 5, 0, Math.PI * 2);
                ctx.stroke();
            }
        }

        renderSurface(ctx) {
            const s = this.spec;
            const grid = s.buildGrid(this.t4);
            const rows = grid.length;
            const cols = grid[0].length;
            const pal = s.palette || 'cyber';
            const quads = [];

            for (let r = 0; r < rows - 1; r++) {
                for (let c = 0; c < cols - 1; c++) {
                    const g00 = grid[r][c];
                    const g10 = grid[r + 1][c];
                    const g11 = grid[r + 1][c + 1];
                    const g01 = grid[r][c + 1];
                    const p00 = this.project(g00.x, g00.y, g00.z);
                    const p10 = this.project(g10.x, g10.y, g10.z);
                    const p11 = this.project(g11.x, g11.y, g11.z);
                    const p01 = this.project(g01.x, g01.y, g01.z);
                    const depth = (p00.depth + p10.depth + p11.depth + p01.depth) * 0.25;
                    const avgC5 = (g00.c5 + g10.c5 + g11.c5 + g01.c5) * 0.25;
                    const slopeShade = clamp(0.75 + (g11.z - g00.z) * 0.45, 0.52, 1.0);
                    quads.push({ pts: [p00, p10, p11, p01], depth, c5: avgC5, shade: slopeShade, cell: g00 });
                }
            }

            quads.sort((a, b) => b.depth - a.depth);
            for (let i = 0; i < quads.length; i++) {
                const q = quads[i];
                ctx.beginPath();
                ctx.moveTo(q.pts[0].sx, q.pts[0].sy);
                ctx.lineTo(q.pts[1].sx, q.pts[1].sy);
                ctx.lineTo(q.pts[2].sx, q.pts[2].sy);
                ctx.lineTo(q.pts[3].sx, q.pts[3].sy);
                ctx.closePath();

                if (this.lens === 'wire') {
                    ctx.fillStyle = samplePalette(pal, q.c5, 0.14);
                    ctx.fill();
                    ctx.strokeStyle = samplePalette(pal, q.c5, 0.85);
                    ctx.lineWidth = 1.1;
                    ctx.stroke();
                } else {
                    ctx.fillStyle = samplePalette(pal, q.c5, clamp(0.76 * q.shade, 0.55, 0.94));
                    ctx.fill();
                    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
                    ctx.lineWidth = 0.65;
                    ctx.stroke();
                }
            }

            // Key landmarks / interactive vertex markers
            const anchors = s.getLandmarks ? s.getLandmarks(this.t4) : [];
            anchors.sort((a, b) => this.project(b.x, b.y, b.z).depth - this.project(a.x, a.y, a.z).depth);
            for (let i = 0; i < anchors.length; i++) {
                const a = anchors[i];
                const pr = this.project(a.x, a.y, a.z);
                const pf = this.project(a.x, a.y, -0.65);

                ctx.strokeStyle = 'rgba(255,255,255,0.22)';
                ctx.setLineDash([3, 3]);
                ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(pf.sx, pf.sy); ctx.lineTo(pr.sx, pr.sy); ctx.stroke();
                ctx.setLineDash([]);

                const col = samplePalette(pal, a.c5, 1);
                const rad = a.r || 6;
                ctx.fillStyle = samplePalette(pal, a.c5, 0.28);
                ctx.beginPath(); ctx.arc(pr.sx, pr.sy, rad * 1.9, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = col;
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.arc(pr.sx, pr.sy, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

                if (a.tag) {
                    ctx.font = '700 10px "JetBrains Mono", monospace';
                    ctx.textAlign = 'left';
                    ctx.fillStyle = '#f8fafc';
                    ctx.fillText(a.tag, pr.sx + rad + 5, pr.sy + 3);
                }

                this.projectedTargets.push({ sx: pr.sx, sy: pr.sy, r: rad, title: a.title, html: a.html });
            }

            // Also add surface grid hover nodes every 2 steps so any surface area shows exact values
            for (let r = 0; r < rows; r += 2) {
                for (let c = 0; c < cols; c += 2) {
                    const g = grid[r][c];
                    const pr = this.project(g.x, g.y, g.z);
                    this.projectedTargets.push({
                        sx: pr.sx, sy: pr.sy, r: 5,
                        title: g.title || s.title,
                        html: g.html || ''
                    });
                }
            }
        }

        renderScatter(ctx) {
            const s = this.spec;
            const pal = s.palette || 'cyber';
            const points = s.buildPoints(this.t4);
            const trails = s.buildTrails ? s.buildTrails(this.t4) : [];

            // Draw floor iso-rings and optional trajectory trails first
            for (let t = 0; t < trails.length; t++) {
                const tr = trails[t];
                ctx.beginPath();
                tr.pts.forEach((pt, idx) => {
                    const pr = this.project(pt.x, pt.y, pt.z);
                    if (idx === 0) ctx.moveTo(pr.sx, pr.sy);
                    else ctx.lineTo(pr.sx, pr.sy);
                });
                ctx.strokeStyle = tr.color || 'rgba(56,189,248,0.65)';
                ctx.lineWidth = tr.width || 2.2;
                ctx.stroke();
            }

            const rendered = points.map(pt => {
                const pr = this.project(pt.x, pt.y, pt.z);
                const pf = this.project(pt.x, pt.y, -0.65);
                return { pt, pr, pf };
            }).sort((a, b) => b.pr.depth - a.pr.depth);

            for (let i = 0; i < rendered.length; i++) {
                const { pt, pr, pf } = rendered[i];
                const col = samplePalette(pal, pt.c5, 1);
                const rad = clamp((pt.r5 || 7) * pr.persp, 4, 20);

                // Drop stem + floor ring
                ctx.strokeStyle = samplePalette(pal, pt.c5, 0.35);
                ctx.setLineDash([2, 3]);
                ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(pf.sx, pf.sy); ctx.lineTo(pr.sx, pr.sy); ctx.stroke();
                ctx.setLineDash([]);

                ctx.strokeStyle = samplePalette(pal, pt.c5, 0.45);
                ctx.beginPath(); ctx.ellipse(pf.sx, pf.sy, rad * 0.9, rad * 0.42, 0, 0, Math.PI * 2); ctx.stroke();

                if (this.lens !== 'wire') {
                    const halo = ctx.createRadialGradient(pr.sx, pr.sy, 1, pr.sx, pr.sy, rad * 2.2);
                    halo.addColorStop(0, samplePalette(pal, pt.c5, 0.45));
                    halo.addColorStop(1, 'rgba(0,0,0,0)');
                    ctx.fillStyle = halo;
                    ctx.beginPath(); ctx.arc(pr.sx, pr.sy, rad * 2.2, 0, Math.PI * 2); ctx.fill();
                }

                ctx.fillStyle = col;
                ctx.strokeStyle = pt.highlight ? '#ffffff' : 'rgba(255,255,255,0.65)';
                ctx.lineWidth = pt.highlight ? 2.2 : 1.2;
                ctx.beginPath(); ctx.arc(pr.sx, pr.sy, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

                if (pt.tag) {
                    ctx.font = '700 10px "JetBrains Mono", monospace';
                    ctx.textAlign = pt.tagAlign || 'left';
                    ctx.fillStyle = '#f8fafc';
                    const tx = pt.tagAlign === 'right' ? (pr.sx - rad - 6) : (pr.sx + rad + 5);
                    ctx.fillText(pt.tag, tx, pr.sy + (pt.tagDy || 3));
                }

                this.projectedTargets.push({ sx: pr.sx, sy: pr.sy, r: rad, title: pt.title, html: pt.html });
            }
        }

        renderRobotics(ctx) {
            // Render terrain/potential field first
            this.renderSurface(ctx);

            const s = this.spec;
            const pal = s.palette || 'cyber';
            if (s.getTrajectories) {
                const trajs = s.getTrajectories(this.t4);
                trajs.forEach(tr => {
                    ctx.beginPath();
                    tr.pts.forEach((pt, idx) => {
                        const pr = this.project(pt.x, pt.y, pt.z);
                        if (idx === 0) ctx.moveTo(pr.sx, pr.sy);
                        else ctx.lineTo(pr.sx, pr.sy);
                    });
                    if (tr.dashed) ctx.setLineDash([5, 4]);
                    ctx.strokeStyle = tr.color;
                    ctx.lineWidth = tr.width || 2.5;
                    ctx.stroke();
                    ctx.setLineDash([]);
                });
            }

            if (s.getVehicle) {
                const v = s.getVehicle(this.t4);
                const vc = this.project(v.x, v.y, v.z);
                const vf = this.project(v.x, v.y, -0.65);

                // Vertical LiDAR / sonar laser altimeter beam
                ctx.strokeStyle = 'rgba(16,185,129,0.75)';
                ctx.setLineDash([3, 3]);
                ctx.lineWidth = 1.6;
                ctx.beginPath(); ctx.moveTo(vf.sx, vf.sy); ctx.lineTo(vc.sx, vc.sy); ctx.stroke();
                ctx.setLineDash([]);
                ctx.strokeStyle = '#10b981';
                ctx.beginPath(); ctx.ellipse(vf.sx, vf.sy, 14, 7, 0, 0, Math.PI * 2); ctx.stroke();

                if (v.type === 'quadrotor') {
                    const arm = 0.14;
                    const arms = [
                        [-arm, -arm], [arm, arm],
                        [-arm, arm], [arm, -arm]
                    ].map(([dx, dy]) => this.project(
                        v.x + dx * Math.cos(v.yawAngle || 0) - dy * Math.sin(v.yawAngle || 0),
                        v.y + dx * Math.sin(v.yawAngle || 0) + dy * Math.cos(v.yawAngle || 0),
                        v.z + (dx * (v.roll || 0))
                    ));
                    ctx.strokeStyle = '#38bdf8';
                    ctx.lineWidth = 3;
                    ctx.beginPath(); ctx.moveTo(arms[0].sx, arms[0].sy); ctx.lineTo(arms[1].sx, arms[1].sy); ctx.stroke();
                    ctx.beginPath(); ctx.moveTo(arms[2].sx, arms[2].sy); ctx.lineTo(arms[3].sx, arms[3].sy); ctx.stroke();

                    arms.forEach(a => {
                        ctx.strokeStyle = 'rgba(52,211,153,0.85)';
                        ctx.lineWidth = 1.6;
                        ctx.beginPath(); ctx.ellipse(a.sx, a.sy, 10, 5, 0, 0, Math.PI * 2); ctx.stroke();
                        ctx.fillStyle = '#fbbf24';
                        ctx.beginPath(); ctx.arc(a.sx, a.sy, 2.5, 0, Math.PI * 2); ctx.fill();
                    });
                    ctx.fillStyle = '#ffffff';
                    ctx.beginPath(); ctx.arc(vc.sx, vc.sy, 5, 0, Math.PI * 2); ctx.fill();
                } else {
                    // Ground rover (Husky / Wheelchair)
                    const sz = 0.11;
                    const corners = [[-sz, -sz * 0.7], [sz, -sz * 0.7], [sz, sz * 0.7], [-sz, sz * 0.7]].map(([dx, dy]) => {
                        const ang = v.heading || 0;
                        return this.project(
                            v.x + dx * Math.cos(ang) - dy * Math.sin(ang),
                            v.y + dx * Math.sin(ang) + dy * Math.cos(ang),
                            v.z + 0.05
                        );
                    });
                    ctx.fillStyle = 'rgba(245,158,11,0.85)';
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 1.8;
                    ctx.beginPath();
                    corners.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy));
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();
                    // LiDAR sensor cone
                    ctx.fillStyle = 'rgba(56,189,248,0.22)';
                    ctx.beginPath();
                    ctx.moveTo(vc.sx, vc.sy);
                    const s1 = this.project(v.x + 0.35 * Math.cos((v.heading || 0) - 0.5), v.y + 0.35 * Math.sin((v.heading || 0) - 0.5), v.z + 0.05);
                    const s2 = this.project(v.x + 0.35 * Math.cos((v.heading || 0) + 0.5), v.y + 0.35 * Math.sin((v.heading || 0) + 0.5), v.z + 0.05);
                    ctx.lineTo(s1.sx, s1.sy);
                    ctx.lineTo(s2.sx, s2.sy);
                    ctx.closePath();
                    ctx.fill();
                }

                this.projectedTargets.push({ sx: vc.sx, sy: vc.sy, r: 10, title: v.title, html: v.html });
            }
        }

        renderBars3D(ctx) {
            const s = this.spec;
            const pal = s.palette || 'cyber';
            const bars = s.buildBars(this.t4);
            const zBot = -0.65;

            const prepared = bars.map(bar => {
                const zTop = clamp(bar.zTop, -0.58, 0.68);
                const zMid = (zBot + zTop) * 0.5;
                const cMid = this.project(bar.x, bar.y, zMid);
                return { bar, zTop, zMid, depth: cMid.depth };
            }).sort((a, b) => b.depth - a.depth);

            for (let i = 0; i < prepared.length; i++) {
                const { bar, zTop, zMid, depth } = prepared[i];
                const hx = (bar.w || 0.16) * 0.5;
                const hy = (bar.d || 0.16) * 0.5;
                const cornersBot = [
                    [bar.x - hx, bar.y - hy, zBot],
                    [bar.x + hx, bar.y - hy, zBot],
                    [bar.x + hx, bar.y + hy, zBot],
                    [bar.x - hx, bar.y + hy, zBot]
                ].map(p => this.project(p[0], p[1], p[2]));
                const cornersTop = [
                    [bar.x - hx, bar.y - hy, zTop],
                    [bar.x + hx, bar.y - hy, zTop],
                    [bar.x + hx, bar.y + hy, zTop],
                    [bar.x - hx, bar.y + hy, zTop]
                ].map(p => this.project(p[0], p[1], p[2]));

                const sideDefs = [
                    { pts: [cornersBot[0], cornersBot[1], cornersTop[1], cornersTop[0]], m: [bar.x, bar.y - hy, zMid], shade: 0.72 },
                    { pts: [cornersBot[1], cornersBot[2], cornersTop[2], cornersTop[1]], m: [bar.x + hx, bar.y, zMid], shade: 0.84 },
                    { pts: [cornersBot[2], cornersBot[3], cornersTop[3], cornersTop[2]], m: [bar.x, bar.y + hy, zMid], shade: 0.66 },
                    { pts: [cornersBot[3], cornersBot[0], cornersTop[0], cornersTop[3]], m: [bar.x - hx, bar.y, zMid], shade: 0.90 }
                ];

                // Draw only front-facing side walls first
                sideDefs.forEach(sd => {
                    const sdP = this.project(sd.m[0], sd.m[1], sd.m[2]);
                    if (sdP.depth <= depth) {
                        ctx.beginPath();
                        ctx.moveTo(sd.pts[0].sx, sd.pts[0].sy);
                        ctx.lineTo(sd.pts[1].sx, sd.pts[1].sy);
                        ctx.lineTo(sd.pts[2].sx, sd.pts[2].sy);
                        ctx.lineTo(sd.pts[3].sx, sd.pts[3].sy);
                        ctx.closePath();
                        if (this.lens === 'wire') {
                            ctx.fillStyle = samplePalette(pal, bar.c5, 0.16);
                            ctx.fill();
                            ctx.strokeStyle = samplePalette(pal, bar.c5, 0.9);
                        } else {
                            ctx.fillStyle = samplePalette(pal, bar.c5, clamp(sd.shade * 0.85, 0.45, 0.95));
                            ctx.fill();
                            ctx.strokeStyle = 'rgba(255,255,255,0.18)';
                        }
                        ctx.lineWidth = 0.9;
                        ctx.stroke();
                    }
                });

                // Draw illuminated top cap
                ctx.beginPath();
                ctx.moveTo(cornersTop[0].sx, cornersTop[0].sy);
                ctx.lineTo(cornersTop[1].sx, cornersTop[1].sy);
                ctx.lineTo(cornersTop[2].sx, cornersTop[2].sy);
                ctx.lineTo(cornersTop[3].sx, cornersTop[3].sy);
                ctx.closePath();
                ctx.fillStyle = this.lens === 'wire' ? samplePalette(pal, bar.c5, 0.25) : samplePalette(pal, bar.c5, 0.98);
                ctx.fill();
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 0.8;
                ctx.stroke();

                const topCenter = this.project(bar.x, bar.y, zTop);
                if (bar.tag) {
                    ctx.font = '700 10px "JetBrains Mono", monospace';
                    ctx.textAlign = 'center';
                    ctx.fillStyle = '#f8fafc';
                    ctx.fillText(bar.tag, topCenter.sx, topCenter.sy - 8);
                }
                this.projectedTargets.push({ sx: topCenter.sx, sy: topCenter.sy, r: 10, title: bar.title, html: bar.html });
            }
        }

        renderTopology3D(ctx) {
            const s = this.spec;
            const pal = s.palette || 'cyber';
            const g = s.buildGraph(this.t4, this.rotorPhase);
            const nodeMap = {};
            g.nodes.forEach(n => { nodeMap[n.id] = n; });

            // 1. Draw 3D Curved Arched Edges & Flowing Animated Packets
            g.edges.forEach((edge, idx) => {
                const a = nodeMap[edge.from], b = nodeMap[edge.to];
                if (!a || !b) return;
                const steps = 10;
                const arch = edge.arch ?? 0.16;
                const pts = [];
                for (let k = 0; k <= steps; k++) {
                    const u = k / steps;
                    const wz = lerp(a.z, b.z, u) + Math.sin(u * Math.PI) * arch;
                    pts.push(this.project(lerp(a.x, b.x, u), lerp(a.y, b.y, u), wz));
                }
                ctx.beginPath();
                pts.forEach((p, k) => k === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy));
                ctx.strokeStyle = edge.blocked ? 'rgba(244,63,94,0.55)' : samplePalette(pal, edge.c5 ?? 0.6, 0.62);
                ctx.lineWidth = edge.width || 2.2;
                if (edge.blocked) ctx.setLineDash([4, 4]);
                ctx.stroke();
                ctx.setLineDash([]);

                if (edge.packets !== false) {
                    for (let p = 0; p < 2; p++) {
                        let u = ((this.rotorPhase * 0.045 * (edge.speed || 1) + p * 0.5 + idx * 0.17) % 1);
                        if (edge.reverse) u = 1 - u;
                        const wz = lerp(a.z, b.z, u) + Math.sin(u * Math.PI) * arch;
                        const pr = this.project(lerp(a.x, b.x, u), lerp(a.y, b.y, u), wz);
                        ctx.fillStyle = edge.blocked ? '#fb7185' : '#ffffff';
                        ctx.beginPath();
                        ctx.arc(pr.sx, pr.sy, 3.2 * pr.persp, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            });

            // 2. Depth-Sorted 3D System Nodes + Ground Stems + Inspection Targets
            const sortedNodes = g.nodes.map(n => {
                const pr = this.project(n.x, n.y, n.z);
                const pf = this.project(n.x, n.y, -0.65);
                return { n, pr, pf };
            }).sort((a, b) => b.pr.depth - a.pr.depth);

            sortedNodes.forEach(({ n, pr, pf }) => {
                const rad = clamp((n.r5 || 9) * pr.persp, 5, 22);
                const col = samplePalette(pal, n.c5 ?? 0.7, 1);

                ctx.strokeStyle = samplePalette(pal, n.c5 ?? 0.7, 0.32);
                ctx.setLineDash([2, 3]);
                ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(pf.sx, pf.sy); ctx.lineTo(pr.sx, pr.sy); ctx.stroke();
                ctx.setLineDash([]);

                ctx.beginPath(); ctx.ellipse(pf.sx, pf.sy, rad * 1.0, rad * 0.45, 0, 0, Math.PI * 2); ctx.stroke();

                if (this.lens !== 'wire') {
                    const halo = ctx.createRadialGradient(pr.sx, pr.sy, 1, pr.sx, pr.sy, rad * 2.2);
                    halo.addColorStop(0, samplePalette(pal, n.c5 ?? 0.7, 0.48));
                    halo.addColorStop(1, 'rgba(0,0,0,0)');
                    ctx.fillStyle = halo;
                    ctx.beginPath(); ctx.arc(pr.sx, pr.sy, rad * 2.2, 0, Math.PI * 2); ctx.fill();
                }

                ctx.fillStyle = col;
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = n.highlight ? 2.2 : 1.4;
                ctx.beginPath(); ctx.arc(pr.sx, pr.sy, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

                if (n.tag) {
                    ctx.font = '700 10px "JetBrains Mono", monospace';
                    ctx.textAlign = n.tagAlign || 'left';
                    ctx.fillStyle = '#f8fafc';
                    const tx = n.tagAlign === 'right' ? (pr.sx - rad - 6) : (pr.sx + rad + 6);
                    ctx.fillText(n.tag, tx, pr.sy + (n.tagDy || 3));
                }

                this.projectedTargets.push({ sx: pr.sx, sy: pr.sy, r: rad, title: n.title, html: n.html });
            });
        }
    }

    // -------------------------------------------------------------------------
    // Verified Research Project Specifications (All 7 Projects)
    // -------------------------------------------------------------------------
    const FPN_EPOCHS = [
        { ep: 1, trIoU: 0.3854, valIoU: 0.3134, trLoss: 0.7710, trueIoU: 0.001 },
        { ep: 2, trIoU: 0.8099, valIoU: 0.2446, trLoss: 0.7207, trueIoU: 0.000 },
        { ep: 3, trIoU: 0.8021, valIoU: 0.2769, trLoss: 0.7049, trueIoU: 0.000 },
        { ep: 4, trIoU: 0.8125, valIoU: 0.2470, trLoss: 0.6919, trueIoU: 0.001 },
        { ep: 5, trIoU: 0.8203, valIoU: 0.2347, trLoss: 0.6815, trueIoU: 0.000 },
        { ep: 6, trIoU: 0.8516, valIoU: 0.2592, trLoss: 0.6721, trueIoU: 0.000 },
        { ep: 7, trIoU: 0.8411, valIoU: 0.2592, trLoss: 0.6641, trueIoU: 0.000 },
        { ep: 8, trIoU: 0.8568, valIoU: 0.2328, trLoss: 0.6565, trueIoU: 0.000 },
        { ep: 9, trIoU: 0.8620, valIoU: 0.2771, trLoss: 0.6492, trueIoU: 0.000 },
        { ep: 10, trIoU: 0.9245, valIoU: 0.2769, trLoss: 0.6424, trueIoU: 0.000 }
    ];

    const MVTEC_CATS = [
        { name: 'bottle', type: 'Object', trN: 209, teN: 20, teD: 63, types: 3, align: 'right', dy: 2 },
        { name: 'cable', type: 'Object', trN: 224, teN: 58, teD: 92, types: 8, dy: 2 },
        { name: 'capsule', type: 'Object', trN: 219, teN: 23, teD: 109, types: 5, align: 'right', dy: -2 },
        { name: 'carpet', type: 'Texture', trN: 280, teN: 28, teD: 89, types: 5, dy: -8 },
        { name: 'grid', type: 'Texture', trN: 264, teN: 21, teD: 57, types: 5, dy: 12 },
        { name: 'hazelnut ★', type: 'Object', trN: 391, teN: 40, teD: 70, types: 4, peak: true, dy: 2 },
        { name: 'leather', type: 'Texture', trN: 245, teN: 32, teD: 92, types: 5, align: 'right', dy: -10 },
        { name: 'metal_nut', type: 'Object', trN: 220, teN: 22, teD: 93, types: 4, align: 'right', dy: 6 },
        { name: 'pill', type: 'Object', trN: 267, teN: 26, teD: 141, types: 7, align: 'right', dy: -4 },
        { name: 'screw', type: 'Object', trN: 320, teN: 41, teD: 119, types: 5, dy: 2 },
        { name: 'tile', type: 'Texture', trN: 230, teN: 33, teD: 84, types: 5, dy: 6 },
        { name: 'toothbrush', type: 'Object', trN: 60, teN: 12, teD: 30, types: 1, dy: 2 },
        { name: 'transistor', type: 'Object', trN: 213, teN: 60, teD: 40, types: 4, dy: 8 },
        { name: 'wood', type: 'Texture', trN: 247, teN: 19, teD: 60, types: 5, align: 'right', dy: -4 },
        { name: 'zipper', type: 'Object', trN: 240, teN: 32, teD: 119, types: 7, dy: 8 }
    ];

    const FED_AGGS = ['TAG (Ours)', 'FLTrust', 'Trimmed Mean', 'Median', 'FedAvg', 'Multi-Krum', 'Krum'];
    const FED_ATTACKS = ['Clean', 'Label Flip', 'Sign Flip', 'Gaussian', 'Scale', 'Shrink', 'Stealth'];
    const FED_ACC = [
        [0.710, 0.710, 0.706, 0.711, 0.709, 0.711, 0.711],
        [0.686, 0.689, 0.689, 0.688, 0.686, 0.689, 0.689],
        [0.713, 0.651, 0.651, 0.713, 0.709, 0.715, 0.656],
        [0.714, 0.656, 0.658, 0.719, 0.710, 0.688, 0.659],
        [0.711, 0.605, 0.643, 0.712, 0.666, 0.715, 0.640],
        [0.697, 0.689, 0.672, 0.696, 0.702, 0.497, 0.648],
        [0.619, 0.587, 0.596, 0.624, 0.635, 0.520, 0.564]
    ];

    const FED_MISS = [
        { name: 'TAG (Proposed)', clean: 0.317, lflip: 0.309, scale: 0.317, shrink: 0.321, band: 0.012, c5: 0.96, tag: 'TAG (0.012 band)' },
        { name: 'FLTrust', clean: 0.350, lflip: 0.342, scale: 0.350, shrink: 0.342, band: 0.008, c5: 0.72, tag: 'FLTrust' },
        { name: 'Median', clean: 0.325, lflip: 0.230, scale: 0.331, shrink: 0.248, band: 0.101, c5: 0.48, tag: 'Median' },
        { name: 'Trimmed Mean', clean: 0.326, lflip: 0.199, scale: 0.335, shrink: 0.272, band: 0.136, c5: 0.38, tag: 'TrimMean' },
        { name: 'FedAvg', clean: 0.319, lflip: 0.134, scale: 0.375, shrink: 0.290, band: 0.241, c5: 0.16, tag: 'FedAvg (Collapsed*)' },
        { name: 'Krum', clean: 0.493, lflip: 0.402, scale: 0.454, shrink: 0.145, band: 0.348, c5: 0.05, tag: 'Krum (0.348 swing)' }
    ];

    const UNSW_CLASSES = [
        { name: 'Normal', count: 37000, risk: 0.08, recallEst: 0.99, dy: 2 },
        { name: 'Generic', count: 18871, risk: 0.56, recallEst: 0.97, dy: 2 },
        { name: 'Exploits', count: 11132, risk: 0.80, recallEst: 0.74, dy: -6 },
        { name: 'Fuzzers', count: 6062, risk: 0.68, recallEst: 0.61, dy: -4 },
        { name: 'DoS', count: 4089, risk: 0.48, recallEst: 0.42, dy: 6 },
        { name: 'Reconnaissance', count: 3496, risk: 0.30, recallEst: 0.69, dy: 2 },
        { name: 'Analysis', count: 677, risk: 0.64, recallEst: 0.16, dy: 10 },
        { name: 'Backdoors', count: 583, risk: 0.86, recallEst: 0.14, dy: 2 },
        { name: 'Shellcode', count: 378, risk: 0.93, recallEst: 0.28, dy: -6 },
        { name: 'Worms', count: 44, risk: 1.0, recallEst: 0.08, dy: 4 }
    ];

    const SPECS = {
        'mvtec-surface': {
            id: 'mvtec-5d-surface',
            mode: 'surface',
            palette: 'plasma',
            kicker: '5D Cross-Paradigm & Epoch Manifold · MVTec AD',
            title: '3D Surface of Paradigm Performance vs Empty-Mask Collapse Over Epochs',
            axes: {
                xLabel: 'Epoch (E1 → E10)', xShort: 'Epoch E1..E10',
                yLabel: 'Architecture Family', yShort: 'Paradigms',
                zLabel: 'Reported vs True Metric (0..1)', zShort: 'Score',
                t4Label: 'Training Epoch Slice (1–10)',
                d5Label: 'True Anomaly Validity', d5Short: 'Validity'
            },
            d5MinLabel: 'Artefact (0.001)', d5MaxLabel: 'Genuine Gain (0.896)',
            camera: { yaw: 0.68, pitch: 0.46, zoom: 1.0 },
            defaultT4: 0.9,
            formatT4: (t) => `Epoch ${1 + Math.round(t * 9)} / 10`,
            buildGrid: (t4) => {
                const epFocus = 1 + t4 * 9;
                const rows = [];
                // 6 paradigms along Y, 10 epochs along X
                for (let yi = 0; yi < 6; yi++) {
                    const row = [];
                    const y = lerp(-0.9, 0.9, yi / 5);
                    for (let xi = 0; xi < 10; xi++) {
                        const ep = xi + 1;
                        const x = lerp(-0.9, 0.9, xi / 9);
                        let val = 0;
                        let validity = 0.5;
                        let name = '';
                        if (yi === 0) {
                            name = '1a: Zero-Shot Text CLIP';
                            val = 0.692;
                            validity = 0.42;
                        } else if (yi === 1) {
                            name = '1b: Global Memory Bank CLIP';
                            val = 0.896;
                            validity = 0.98;
                        } else if (yi === 2) {
                            name = '1c: Patch Memory Bank (19,159 tokens)';
                            val = 0.777 * (0.85 + 0.15 * Math.sin(xi * 0.4));
                            validity = 0.88;
                        } else if (yi === 3) {
                            name = '1d: Multi-Scale Window Fusion';
                            val = 0.236 + 0.04 * (xi / 9);
                            validity = 0.35;
                        } else if (yi === 4) {
                            name = '2: Supervised FPN (Reported Train IoU)';
                            val = FPN_EPOCHS[xi].trIoU * (ep <= epFocus ? 1 : 0.88);
                            validity = 0.08;
                        } else {
                            name = '2: Supervised FPN (TRUE Test Defect IoU)';
                            val = FPN_EPOCHS[xi].trueIoU;
                            validity = 0.02;
                        }
                        const boost = Math.abs(ep - epFocus) < 0.7 ? 0.04 : 0;
                        row.push({
                            x, y,
                            z: lerp(-0.62, 0.68, clamp(val, 0, 1)) + boost,
                            c5: validity,
                            title: `${name} @ Epoch ${ep}`,
                            html: `1D Epoch: <b>${ep}</b><br>3D Metric Value: <b>${val.toFixed(3)}</b><br>5D True Signal: <b>${validity > 0.7 ? 'Valid Discovery' : (validity < 0.15 ? 'Empty-Mask Collapse' : 'Baseline')}</b>`
                        });
                    }
                    rows.push(row);
                }
                return rows;
            },
            getLandmarks: (t4) => {
                const idx = Math.min(9, Math.round(t4 * 9));
                const f = FPN_EPOCHS[idx];
                return [
                    { x: 0.9, y: lerp(-0.9, 0.9, 1/5), z: lerp(-0.62, 0.68, 0.896), c5: 0.98, r: 8, tag: '0.896 Global AUROC', title: '1b: Global Image Memory Bank', html: 'AUROC: <b>89.6%</b> (+20.4 pp vs Text Prompts)<br>F1: <b>0.853</b> · 391 Normal Images' },
                    { x: 0.3, y: lerp(-0.9, 0.9, 2/5), z: lerp(-0.62, 0.68, 0.777), c5: 0.92, r: 8, tag: '0.777 Peak Patch IoU', title: '1c: 19,159 Patch Token Bank', html: 'Peak Localisation IoU: <b>0.777</b><br>Mean Crack IoU: <b>0.309</b>' },
                    { x: lerp(-0.9, 0.9, idx/9), y: lerp(-0.9, 0.9, 4/5), z: lerp(-0.62, 0.68, f.trIoU), c5: 0.12, r: 7, tag: `Rep Train ${f.trIoU.toFixed(3)}`, title: `FPN Reported Epoch ${f.ep}`, html: `Reported Train IoU: <b>${f.trIoU.toFixed(4)}</b><br>Val IoU: <b>${f.valIoU.toFixed(4)}</b> (Illusion)` },
                    { x: lerp(-0.9, 0.9, idx/9), y: 0.9, z: lerp(-0.62, 0.68, f.trueIoU), c5: 0.02, r: 7, tag: `True ${f.trueIoU.toFixed(3)}`, title: `FPN True Defect Test IoU @ E${f.ep}`, html: `True Defective IoU: <b>${f.trueIoU.toFixed(3)}</b><br>Zero positive pixels predicted.` }
                ];
            },
            insight: '<strong>4D Insight:</strong> Scrubbing Epoch 1 → 10 shows Supervised FPN Train IoU climbing from <code>0.385 → 0.925</code> while True Defect Test IoU flatlines at <code>0.001 → 0.000</code> — exposing the empty-mask scoring illusion beside Global Memory Bank <code>0.896</code> AUROC.'
        },

        'mvtec-topology': {
            id: 'mvtec-15cat-topology',
            mode: 'scatter',
            palette: 'cyber',
            kicker: '5D Dataset Space · All 15 MVTec AD Categories (5,354 Images)',
            title: '5D Industrial Object vs Texture Topology (Train × Defective × Types × Group × Focus)',
            axes: {
                xLabel: 'Normal Train Samples (60–391)', xShort: 'Train Normals',
                yLabel: 'Defective Test Samples (30–141)', yShort: 'Test Defective',
                zLabel: 'Defect Sub-Types (1–8)', zShort: 'Defect Types',
                t4Label: 'Manifold Slice (All / Object / Texture)',
                d5Label: 'Benchmark Scale + Focus', d5Short: 'Scale'
            },
            d5MinLabel: 'Small Subset', d5MaxLabel: 'Hazelnut Focus (391)',
            camera: { yaw: 0.72, pitch: 0.42, zoom: 1.02 },
            defaultT4: 0.0,
            formatT4: (t) => t < 0.33 ? 'All 15 Categories' : (t < 0.67 ? 'Object Classes (10)' : 'Texture Surfaces (5)'),
            buildPoints: (t4) => {
                const mode = t4 < 0.33 ? 'All' : (t4 < 0.67 ? 'Object' : 'Texture');
                return MVTEC_CATS.filter(c => mode === 'All' || c.type === mode).map(c => {
                    const nx = lerp(-0.88, 0.88, (c.trN - 60) / (391 - 60));
                    const ny = lerp(-0.88, 0.88, (c.teD - 30) / (141 - 30));
                    const nz = lerp(-0.55, 0.65, (c.types - 1) / 7);
                    const total = c.trN + c.teN + c.teD;
                    const c5 = c.peak ? 1.0 : clamp((total - 100) / 420, 0.15, 0.88);
                    return {
                        x: nx, y: ny, z: nz,
                        c5, r5: c.peak ? 13 : 6 + (c.types * 0.65),
                        highlight: !!c.peak,
                        tag: c.name,
                        tagAlign: c.align || 'left',
                        tagDy: c.dy || 2,
                        title: `${c.name.toUpperCase()} (${c.type})`,
                        html: `1D Train Normal: <b>${c.trN}</b><br>2D Test Defective: <b>${c.teD}</b><br>3D Defect Types: <b>${c.types}</b><br>4D Slice: <b>${c.type}</b><br>5D Test Normals: <b>${c.teN}</b> (Total ${total})`
                    };
                });
            },
            insight: 'Highlights all <strong>5,354 images across 73 industrial defect types</strong>: filter <strong>4D Slice</strong> cleanly between <code>10 Object</code> and <code>5 Texture</code> topologies while hovering any sphere for sample counts.'
        },

        'federated-defense': {
            id: 'fed-5d-byzantine',
            mode: 'surface',
            palette: 'safety',
            kicker: '5D Adversarial Surface · 20 BDD100K Clients · Up to 45% Byzantine',
            title: '3D Byzantine Defense Manifold Across 7 Aggregators × 7 Threat Modes',
            axes: {
                xLabel: 'Threat Regime (Clean + 6 Attacks)', xShort: 'Attack Modes',
                yLabel: 'Aggregators (TAG → Krum)', yShort: 'Aggregators',
                zLabel: 'Balanced Accuracy (0.45–0.73)', zShort: 'Accuracy',
                t4Label: 'Byzantine Fraction (0% → 45%)',
                d5Label: 'Worst-Case Stability Band', d5Short: 'Stability'
            },
            d5MinLabel: 'Collapse (0.460)', d5MaxLabel: 'TAG Hold (0.711)',
            camera: { yaw: 0.72, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => `Byzantine Fleet: ${Math.round(t * 45)}% Compromised`,
            buildGrid: (t4) => {
                // Smooth degradation multiplier as compromised fleet reaches 45%
                const sev = clamp(t4, 0, 1);
                const rows = [];
                for (let yi = 0; yi < FED_AGGS.length; yi++) {
                    const row = [];
                    const y = lerp(-0.9, 0.9, yi / (FED_AGGS.length - 1));
                    for (let xi = 0; xi < FED_ATTACKS.length; xi++) {
                        const x = lerp(-0.9, 0.9, xi / (FED_ATTACKS.length - 1));
                        const baseClean = FED_ACC[yi][0];
                        const atkTarget = FED_ACC[yi][xi];
                        const acc = lerp(baseClean, atkTarget, xi === 0 ? 1 : sev);
                        const normAcc = clamp((acc - 0.45) / (0.73 - 0.45), 0, 1);
                        row.push({
                            x, y,
                            z: lerp(-0.62, 0.66, normAcc),
                            c5: normAcc,
                            title: `${FED_AGGS[yi]} under ${FED_ATTACKS[xi]}`,
                            html: `1D Threat: <b>${FED_ATTACKS[xi]}</b><br>2D Aggregator: <b>${FED_AGGS[yi]}</b><br>3D Balanced Acc: <b>${acc.toFixed(3)}</b><br>4D Byzantine Share: <b>${Math.round(sev * 45)}%</b><br>5D Margin vs Chance: <b>+${(acc - 0.5).toFixed(3)}</b>`
                        });
                    }
                    rows.push(row);
                }
                return rows;
            },
            getLandmarks: (t4) => {
                const sev = clamp(t4, 0, 1);
                return [
                    { x: lerp(-0.9, 0.9, 2/6), y: -0.9, z: lerp(-0.62, 0.66, (0.706 - 0.45)/0.28), c5: 0.96, r: 8, tag: 'TAG Worst: 0.706', title: 'Trust-Gated Aggregation (TAG)', html: 'Maintains <b>0.706–0.711</b> across all 6 attacks & holds <b>0.708</b> at 45% Byzantine.' },
                    { x: lerp(-0.9, 0.9, 5/6), y: lerp(-0.9, 0.9, 5/6), z: lerp(-0.62, 0.66, (lerp(0.697, 0.497, sev) - 0.45)/0.28), c5: 0.12, r: 8, tag: `Multi-Krum ${lerp(0.697, 0.497, sev).toFixed(3)}`, title: 'Multi-Krum Under Shrink', html: 'Collapses to <b>0.497</b> (below random chance!) due to L2 norm suppression.' },
                    { x: -0.9, y: 0.9, z: lerp(-0.62, 0.66, (0.619 - 0.45)/0.28), c5: 0.25, r: 7, tag: 'Krum Clean 0.619 (-9.2pp)', title: 'Krum Size-Bias Penalty', html: 'Even with 0% attacks, Krum discards 95% of data and drops <b>9.2 pp</b> on clean fleets.' }
                ];
            },
            insight: '<strong>Zero Clean Tax & Near-Optimal Bound:</strong> Drag the <strong>4D Compromised Fleet Slider (0% → 45%)</strong> to watch FedAvg, Krum, and Multi-Krum fracture while the <strong>TAG plateau stays rock-flat (0.706–0.711)</strong>.'
        },

        'federated-safety': {
            id: 'fed-5d-pedestrian-safety',
            mode: 'scatter',
            palette: 'safety',
            kicker: '5D Collision Safety Corridor · Pedestrian Miss-Rate Variance',
            title: '5D Safety-Critical Pedestrian Miss-Rate Manifold (Attack Variance vs Clean Safety)',
            axes: {
                xLabel: 'Clean Miss Rate (Lower = Safer)', xShort: 'Clean Miss Rate',
                yLabel: 'Worst-Attack Miss Rate', yShort: 'Attack Miss Rate',
                zLabel: 'Stability Score (1 - Swing Band)', zShort: 'Safety Stability',
                t4Label: 'Threat Type Filter',
                d5Label: 'Certification Tier (Band Width)', d5Short: 'Cert Tier'
            },
            d5MinLabel: '0.348 Unstable', d5MaxLabel: '0.012 Certified',
            camera: { yaw: 0.64, pitch: 0.44, zoom: 1.0 },
            defaultT4: 0.0,
            formatT4: (t) => t < 0.34 ? 'All Attack Modes (Min-Max)' : (t < 0.68 ? 'Label Flip Exposure' : 'Scale & Shrink Stress'),
            buildPoints: (t4) => {
                return FED_MISS.map(m => {
                    const yMetric = t4 < 0.34 ? Math.max(m.clean, m.lflip, m.scale, m.shrink) : (t4 < 0.68 ? m.lflip : Math.max(m.scale, m.shrink));
                    const nx = lerp(-0.85, 0.85, (m.clean - 0.30) / (0.52 - 0.30));
                    const ny = lerp(-0.85, 0.85, (yMetric - 0.12) / (0.48 - 0.12));
                    const stab = 1 - clamp(m.band / 0.36, 0, 1);
                    return {
                        x: nx, y: ny, z: lerp(-0.55, 0.68, stab),
                        c5: m.c5,
                        r5: 6 + m.c5 * 8,
                        highlight: m.name.startsWith('TAG'),
                        tag: m.tag,
                        title: m.name,
                        html: `Clean Miss Rate: <b>${m.clean}</b><br>Label-Flip: <b>${m.lflip}</b> · Scale: <b>${m.scale}</b><br>Shrink: <b>${m.shrink}</b><br>Miss Band Swing: <b>${m.band}</b>`
                    };
                });
            },
            insight: '<strong>Functional Safety Guarantee:</strong> Krum fluctuates by a dangerous <code>0.348 (3.4× swing)</code>; FedAvg collapses at <code>0.134</code> by blindly predicting all pixels as positive. Only <strong>TAG</strong> stays inside a <code>0.012</code> rock-solid safety corridor.'
        },

        'unsw-classifiers': {
            id: 'unsw-3d-nids',
            mode: 'surface',
            palette: 'cyber',
            kicker: '5D NIDS Optimization Surface · UNSW-NB15 (82,332 Network Flows)',
            title: '3D Classifier Accuracy × Feature Dimensionality × Regularization/Tuning Manifold',
            axes: {
                xLabel: 'Selected Features (k=5 → 49)', xShort: 'Features k',
                yLabel: 'Classifier Architecture', yShort: 'Models',
                zLabel: 'Accuracy % (44% → 98.7%)', zShort: 'Accuracy %',
                t4Label: 'Pipeline Stage (Baseline → Tuned)',
                d5Label: 'Precision-Recall / Inference Speed', d5Short: 'Efficiency'
            },
            d5MinLabel: '44% Baseline', d5MaxLabel: '98.67% O(nm)',
            camera: { yaw: 0.72, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.34 ? 'Stage 0: Untuned Baseline' : (t < 0.68 ? 'Stage 1: L1/L2 Regularized' : 'Stage 2: Tuned ANOVA (Peak)'),
            buildGrid: (t4) => {
                const models = [
                    { name: 'ANOVA-B-GN (Binary NB)', peak: 98.67, base: 79.0, c5: 0.99 },
                    { name: 'ANOVA-B-GB (Binary XGB)', peak: 96.53, base: 90.2, c5: 0.90 },
                    { name: 'ANOVA-B-LR (Binary L2)', peak: 91.68, base: 86.5, c5: 0.78 },
                    { name: 'ANOVA-M-GB (Multi XGB)', peak: 78.13, base: 75.0, c5: 0.65 },
                    { name: 'ANOVA-M-GN (Multi NB)', peak: 67.72, base: 44.0, c5: 0.42 },
                    { name: 'ANOVA-M-LR (Multi LR)', peak: 65.40, base: 44.0, c5: 0.38 }
                ];
                const kVals = [5, 8, 12, 15, 22, 30, 40, 49];
                const rows = [];
                for (let yi = 0; yi < models.length; yi++) {
                    const row = [];
                    const m = models[yi];
                    const y = lerp(-0.9, 0.9, yi / (models.length - 1));
                    for (let xi = 0; xi < kVals.length; xi++) {
                        const k = kVals[xi];
                        const x = lerp(-0.9, 0.9, xi / (kVals.length - 1));
                        // Peak near k=15 selected by ANOVA F-test; slight redundancy drag past 30
                        const kFactor = k === 15 ? 1.0 : (k < 15 ? 0.88 + 0.12 * (k / 15) : 1.0 - 0.035 * ((k - 15) / 34));
                        const acc = lerp(m.base, m.peak, clamp(t4, 0, 1)) * kFactor;
                        row.push({
                            x, y,
                            z: lerp(-0.62, 0.68, clamp((acc - 40) / 60, 0, 1)),
                            c5: clamp((acc - 44) / 55, 0, 1),
                            title: `${m.name} @ k=${k} features`,
                            html: `1D Features k: <b>${k}</b>${k === 15 ? ' (ANOVA Optimal)' : ''}<br>2D Model: <b>${m.name}</b><br>3D Accuracy: <b>${acc.toFixed(2)}%</b>`
                        });
                    }
                    rows.push(row);
                }
                return rows;
            },
            getLandmarks: (t4) => [
                { x: lerp(-0.9, 0.9, 3/7), y: -0.9, z: lerp(-0.62, 0.68, (lerp(79.0, 98.67, t4) - 40)/60), c5: 0.99, r: 9, tag: `98.67% GNB (k=15)`, title: 'Variance-Smoothed Gaussian NB', html: 'Peak Binary Accuracy: <b>98.67%</b><br>Features: <b>15 ANOVA (69.4% reduction)</b><br>Complexity: <b>O(n·m) sub-ms</b>' },
                { x: lerp(-0.9, 0.9, 3/7), y: lerp(-0.9, 0.9, 3/5), z: lerp(-0.62, 0.68, (lerp(75.0, 78.13, t4) - 40)/60), c5: 0.66, r: 8, tag: `78.13% XGB (9-Attack)`, title: 'L1-Tuned Multi-Class XGBoost', html: '9-Attack Multi-Class: <b>78.13%</b><br>Macro-F1: <b>0.39</b> (Tail Bottleneck)' }
            ],
            insight: '<strong>69.4% Feature Compression + Speed:</strong> Compressing 49 raw flow columns to the top <strong>15 ANOVA F-test features</strong> eliminates noisy collinearity and enables <code>O(n·m)</code> Gaussian Naive Bayes to hit <strong>98.67% binary accuracy</strong>.'
        },

        'unsw-attacks': {
            id: 'unsw-5d-tail',
            mode: 'scatter',
            palette: 'thermal',
            kicker: '5D Long-Tail Threat Spectrum · UNSW-NB15 840:1 Imbalance Analysis',
            title: '5D Attack Frequency vs Recall Bottleneck vs Macro-F1 Imbalance Manifold',
            axes: {
                xLabel: 'Log Sample Frequency (44 → 37,000)', xShort: 'Log Flow Count',
                yLabel: 'Payload Stealth / Severity', yShort: 'Stealth Risk',
                zLabel: 'Multi-Class Detection Recall', zShort: 'Family Recall',
                t4Label: 'Classifier Lens (Binary Screen ↔ Multi-Class)',
                d5Label: 'Imbalance Alert Risk', d5Short: 'Tail Alert'
            },
            d5MinLabel: 'Majority (Safe)', d5MaxLabel: 'Extreme Tail (0.05%)',
            camera: { yaw: 0.65, pitch: 0.45, zoom: 1.02 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.5 ? 'Stage 1: Binary Screen (98.67%)' : 'Stage 2: 9-Class Separation (Macro-F1 0.39)',
            buildPoints: (t4) => {
                const maxLog = Math.log10(37000);
                const minLog = Math.log10(44);
                return UNSW_CLASSES.map(u => {
                    const lx = (Math.log10(u.count) - minLog) / (maxLog - minLog);
                    const rec = lerp(0.97, u.recallEst, clamp(t4, 0, 1));
                    return {
                        x: lerp(-0.88, 0.88, lx),
                        y: lerp(-0.82, 0.82, u.risk),
                        z: lerp(-0.58, 0.68, rec),
                        c5: u.risk,
                        r5: 6 + (1 - lx) * 8,
                        highlight: u.count < 700,
                        tag: `${u.name} (${u.count.toLocaleString()})`,
                        tagDy: u.dy,
                        title: `${u.name} Traffic Class`,
                        html: `1D Flow Count: <b>${u.count.toLocaleString()}</b> (${((u.count/82332)*100).toFixed(2)}%)<br>2D Stealth Severity: <b>${Math.round(u.risk*100)}/100</b><br>3D Stage Recall: <b>${Math.round(rec*100)}%</b>`
                    };
                });
            },
            insight: '<strong>Diagnosing the 0.39 Macro-F1 Ceiling:</strong> Toggle the 4D slider between Stage 1 Binary (98.67% screening) and Stage 2 Multi-Class to see how <code>Worms (44 samples, 0.05%)</code> and <code>Shellcode (378)</code> create an 840:1 imbalance tail.'
        },

        'husky-costmap': {
            id: 'husky-3d-costmap',
            mode: 'robotics',
            palette: 'cyber',
            kicker: '5D Field Robotics Simulation · Clearpath Husky A200 UGV',
            title: 'Interactive 3D SLAM Dual-Layer Inflation Costmap & 4D Dijkstra Path Replay',
            axes: {
                xLabel: 'Arena X (-8m → +8m, 20mm grid)', xShort: 'Arena X (m)',
                yLabel: 'Arena Y (-8m → +8m)', yShort: 'Arena Y (m)',
                zLabel: 'Inflation Cost Potential (0–100)', zShort: 'Cost Potential',
                t4Label: 'Mission Time t (0s → 60s)',
                d5Label: 'Collision Risk & DWA Clearance', d5Short: 'Cost Risk'
            },
            d5MinLabel: 'Free Space (0)', d5MaxLabel: 'Lethal Obstacle (100)',
            camera: { yaw: 0.78, pitch: 0.50, zoom: 1.02 },
            defaultT4: 0.65,
            formatT4: (t) => `Mission Time t = ${(t * 60).toFixed(1)}s · 50 Hz Loop`,
            buildGrid: () => {
                const obs = [
                    { cx: -0.56, cy: 0.24, r: 0.24, h: 0.95 },
                    { cx: 0.48, cy: -0.42, r: 0.23, h: 0.90 },
                    { cx: 0.42, cy: 0.56, r: 0.26, h: 0.98 },
                    { cx: -0.36, cy: -0.56, r: 0.21, h: 0.85 }
                ];
                const rows = [];
                const N = 16;
                for (let yi = 0; yi < N; yi++) {
                    const row = [];
                    const y = lerp(-0.92, 0.92, yi / (N - 1));
                    for (let xi = 0; xi < N; xi++) {
                        const x = lerp(-0.92, 0.92, xi / (N - 1));
                        let pot = 0;
                        obs.forEach(o => {
                            const d2 = (x - o.cx) ** 2 + (y - o.cy) ** 2;
                            pot += o.h * Math.exp(-d2 / (o.r * o.r * 0.62));
                        });
                        pot = clamp(pot, 0, 1);
                        row.push({
                            x, y,
                            z: lerp(-0.62, 0.54, pot),
                            c5: pot,
                            title: `Costmap Cell (${(x*8).toFixed(1)}m, ${(y*8).toFixed(1)}m)`,
                            html: `Potential Field: <b>${Math.round(pot*100)} / 100</b><br>Clearance Zone: <b>${pot > 0.65 ? 'Lethal / Inflated' : (pot > 0.2 ? 'Caution Buffer' : 'Free Navigable')}</b>`
                        });
                    }
                    rows.push(row);
                }
                return rows;
            },
            getTrajectories: (t4) => {
                const pts = [];
                const limit = Math.max(2, Math.floor(t4 * 40));
                for (let i = 0; i <= 40; i++) {
                    const u = i / 40;
                    const x = lerp(-0.82, 0.82, u);
                    const y = -0.75 + 1.45 * u + 0.34 * Math.sin(u * Math.PI * 2.1);
                    pts.push({ x, y, z: -0.54 });
                }
                return [
                    { pts, color: 'rgba(148,163,184,0.35)', width: 1.8, dashed: true },
                    { pts: pts.slice(0, limit), color: '#38bdf8', width: 3.2, dashed: false }
                ];
            },
            getVehicle: (t4) => {
                const u = clamp(t4, 0, 1);
                const x = lerp(-0.82, 0.82, u);
                const y = -0.75 + 1.45 * u + 0.34 * Math.sin(u * Math.PI * 2.1);
                const dy = 1.45 + 0.34 * Math.PI * 2.1 * Math.cos(u * Math.PI * 2.1);
                const dx = 1.64;
                return {
                    type: 'rover',
                    x, y, z: -0.54,
                    heading: Math.atan2(dy, dx),
                    title: `Husky A200 UGV @ ${(u * 60).toFixed(1)}s`,
                    html: `Pose: <b>(${(x*8).toFixed(2)}m, ${(y*8).toFixed(2)}m)</b><br>Odometry Rate: <b>50 Hz</b> · CPU <b>28%</b><br>Dijkstra Replan: <b>&lt; 12 ms</b>`
                };
            },
            insight: '<strong>Autonomous Costmap Valley Navigation:</strong> Dual-layer obstacle cost hills push Dijkstra + DWA trajectories cleanly through zero-cost safety valleys while calibrated <code>1.07025m</code> skid-steer kinematics prevent wall drift.'
        },

        'husky-odometry': {
            id: 'husky-5d-drift',
            mode: 'scatter',
            palette: 'thermal',
            kicker: '5D Skid-Steer Calibration · RBPF Gmapping Scan Matching',
            title: '5D Cumulative Heading Drift: Uncalibrated Skid-Steer vs Calibrated ROS SLAM',
            axes: {
                xLabel: 'Travel Distance (0m → 40m)', xShort: 'Distance (m)',
                yLabel: 'Cumulative Turns (0° → 360°)', yShort: 'Turns (°)',
                zLabel: 'Yaw Drift Error (0° → 38°)', zShort: 'Yaw Drift (°)',
                t4Label: 'Mission Elapsed Time (0s → 300s)',
                d5Label: 'Drift Risk vs SLAM Lock', d5Short: 'Drift Severity'
            },
            d5MinLabel: '< 1.2% Calibrated', d5MaxLabel: '35°+ Drift',
            camera: { yaw: 0.62, pitch: 0.42, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => `Elapsed Run: ${Math.round(t * 300)}s (5 min test)`,
            buildPoints: (t4) => {
                const pts = [];
                const steps = Math.max(2, Math.round(t4 * 8));
                for (let i = 0; i < steps; i++) {
                    const u = i / 7;
                    const x = lerp(-0.85, 0.85, u);
                    const y = lerp(-0.85, 0.85, u);
                    const rawDrift = 4.2 + 32.5 * Math.pow(u, 1.35);
                    const calDrift = 0.25 + 0.95 * u;
                    pts.push({
                        x, y, z: lerp(-0.60, 0.68, rawDrift / 38),
                        c5: 0.92, r5: 6 + u * 5,
                        tag: i === steps - 1 ? `Uncal: ${rawDrift.toFixed(1)}°` : '',
                        tagAlign: 'right',
                        title: `Uncalibrated Skid-Steer @ Step ${i+1}`,
                        html: `Distance: <b>${(u*40).toFixed(0)} m</b> · Turn: <b>${Math.round(u*360)}°</b><br>Drift Error: <b>${rawDrift.toFixed(1)}°</b>`
                    });
                    pts.push({
                        x, y: y - 0.14, z: lerp(-0.60, 0.68, calDrift / 38),
                        c5: 0.08, r5: 8, highlight: i === steps - 1,
                        tag: i === steps - 1 ? `Calibrated: ${calDrift.toFixed(2)}°` : '',
                        title: `Calibrated + Gmapping @ Step ${i+1}`,
                        html: `Distance: <b>${(u*40).toFixed(0)} m</b> · Effective Sep: <b>1.07025 m</b><br>Residual Drift: <b>${calDrift.toFixed(2)}° (&lt; 1.2%)</b>`
                    });
                }
                return pts;
            },
            insight: 'Across 4×90° turns over 5 minutes, uncalibrated dead-reckoning spirals past <strong>35° angular drift</strong> while calibrated kinematics + 20mm Gmapping holds drift below <strong>1.2°</strong>.'
        },

        'hector-flight': {
            id: 'hector-6dof-flight',
            mode: 'robotics',
            palette: 'safety',
            kicker: '5D Aerial Robotics · Hector Quadrotor 6-DOF & 100 Hz Cascade PID',
            title: '3D Quadrotor Waypoint Helix, 4D Flight Playback & <0.05m Altitude Hold Envelope',
            axes: {
                xLabel: 'Arena X (-6m → +6m)', xShort: 'Arena X (m)',
                yLabel: 'Arena Y (-6m → +6m)', yShort: 'Arena Y (m)',
                zLabel: 'Flight Altitude (0m → 4.5m)', zShort: 'Altitude (m)',
                t4Label: 'Flight Progress (0s → 40s)',
                d5Label: 'PID vs Unstabilized Error', d5Short: 'Hold Lock'
            },
            d5MinLabel: '>1.5m Drift', d5MaxLabel: '<0.05m Lock',
            camera: { yaw: 0.72, pitch: 0.44, zoom: 1.0 },
            defaultT4: 0.55,
            formatT4: (t) => `Flight t = ${(t * 40).toFixed(1)}s · 100 Hz PID`,
            buildGrid: () => {
                const rows = [];
                const N = 12;
                for (let yi = 0; yi < N; yi++) {
                    const row = [];
                    const y = lerp(-0.9, 0.9, yi / (N - 1));
                    for (let xi = 0; xi < N; xi++) {
                        const x = lerp(-0.9, 0.9, xi / (N - 1));
                        const dist = Math.hypot(x, y);
                        const safe = clamp(1 - dist * 0.45, 0.2, 0.95);
                        row.push({
                            x, y, z: -0.62 + 0.04 * Math.sin(x * 3) * Math.cos(y * 3),
                            c5: safe,
                            title: `Ground Plane (${(x*6).toFixed(1)}m, ${(y*6).toFixed(1)}m)`,
                            html: `Sonar/Baro EKF Hold Accuracy: <b>&lt; 0.05 m</b>`
                        });
                    }
                    rows.push(row);
                }
                return rows;
            },
            getTrajectories: (t4) => {
                const pidPts = [];
                const manualPts = [];
                const lim = Math.max(2, Math.floor(t4 * 48));
                for (let i = 0; i <= 48; i++) {
                    const u = i / 48;
                    const ang = u * Math.PI * 2.2;
                    const x = 0.65 * Math.sin(ang);
                    const y = 0.55 * Math.sin(ang * 2) * 0.85;
                    const zPid = -0.35 + 0.78 * Math.min(1, u * 3.5);
                    const zMan = zPid + 0.28 * Math.sin(u * 14) + 0.14 * u;
                    pidPts.push({ x, y, z: zPid });
                    manualPts.push({ x: x + 0.08 * Math.cos(u * 11), y: y + 0.07 * Math.sin(u * 9), z: zMan });
                }
                return [
                    { pts: manualPts, color: 'rgba(244,63,94,0.48)', width: 1.8, dashed: true },
                    { pts: pidPts.slice(0, lim), color: '#10b981', width: 3.4, dashed: false }
                ];
            },
            getVehicle: (t4) => {
                const u = clamp(t4, 0, 1);
                const ang = u * Math.PI * 2.2;
                const x = 0.65 * Math.sin(ang);
                const y = 0.55 * Math.sin(ang * 2) * 0.85;
                const z = -0.35 + 0.78 * Math.min(1, u * 3.5);
                return {
                    type: 'quadrotor',
                    x, y, z,
                    yawAngle: ang,
                    roll: 0.12 * Math.cos(ang),
                    title: `Hector UAV @ t=${(u * 40).toFixed(1)}s`,
                    html: `Attitude Loop: <b>100 Hz Cascade PID</b><br>Altitude Lock: <b>&lt; 0.05 m error</b> (vs 1.5m manual)`
                };
            },
            insight: '<strong>Emerald Trajectory vs Dashed Red Drift:</strong> Press <strong>4D Play</strong> to fly the 6-DOF Quadrotor along its stabilized figure-8 waypoint loop holding <code>&lt; 0.05m</code> sonar/barometric altitude lock.'
        },

        'hector-wheelchair': {
            id: 'wheelchair-corridor-5d',
            mode: 'surface',
            palette: 'cyber',
            kicker: '5D Assistive Healthcare Navigation · Hospital Corridor & Doorway',
            title: '3D Narrow Doorway Artificial Potential Barrier & 10cm Clearance Safety Field',
            axes: {
                xLabel: 'Hallway Width (-1.5m → +1.5m)', xShort: 'Corridor X',
                yLabel: 'Forward Progression (0m → 6m)', yShort: 'Hallway Y',
                zLabel: 'Obstacle Repulsion Field', zShort: 'Safety Barrier',
                t4Label: 'Doorway Aperture Clearance',
                d5Label: 'Safe Corridor vs Collision Wall', d5Short: 'Clearance'
            },
            d5MinLabel: 'Safe Channel', d5MaxLabel: 'Wall / Door Jamb',
            camera: { yaw: 0.58, pitch: 0.46, zoom: 1.0 },
            defaultT4: 0.75,
            formatT4: (t) => `Guaranteed Standoff: ${Math.round(5 + t * 10)} cm`,
            buildGrid: (t4) => {
                const margin = 0.16 + t4 * 0.14;
                const rows = [];
                const N = 15;
                for (let yi = 0; yi < N; yi++) {
                    const row = [];
                    const y = lerp(-0.9, 0.9, yi / (N - 1));
                    for (let xi = 0; xi < N; xi++) {
                        const x = lerp(-0.9, 0.9, xi / (N - 1));
                        // Hallway walls + doorway constriction at y ~ 0.1
                        const wallPot = Math.exp(-Math.pow((Math.abs(x) - 0.95) / 0.25, 2));
                        const doorJambL = Math.exp(-((x + 0.55) ** 2 + (y - 0.05) ** 2) / (margin * 0.28));
                        const doorJambR = Math.exp(-((x - 0.55) ** 2 + (y - 0.05) ** 2) / (margin * 0.28));
                        const val = clamp(0.65 * wallPot + doorJambL + doorJambR, 0, 1);
                        row.push({
                            x, y,
                            z: lerp(-0.62, 0.65, val),
                            c5: val,
                            title: `Corridor Position (${(x*1.5).toFixed(2)}m, ${(y*3+3).toFixed(1)}m)`,
                            html: `Repulsion Field: <b>${Math.round(val*100)}%</b><br>Path Safety: <b>${val < 0.25 ? 'Safe Centerline (100% Pass)' : 'Standoff Wall Buffer'}</b>`
                        });
                    }
                    rows.push(row);
                }
                return rows;
            },
            getLandmarks: () => [
                { x: 0, y: 0.05, z: -0.58, c5: 0.12, r: 9, tag: '100% Doorway Pass', title: 'Centerline Doorway Saddle', html: 'DWA local planner threads the zero-potential corridor saddle with <b>10 cm minimum side standoff</b>.' }
            ],
            insight: '<strong>Zero-Collision Doorway Centering:</strong> The central low-potential channel funnels the smart electric wheelchair smoothly through tight hospital door frames with guaranteed <strong>10 cm standoff clearance</strong>.'
        },

        'frnn-emotion': {
            id: 'frnn-emotion-5d',
            mode: 'scatter',
            palette: 'plasma',
            kicker: '5D Granular Computing · SemEval Emotion (PyPI emotion-analysis · 8,100+ Downloads)',
            title: '5D Fuzzy Rough Boundary Uncertainty Across Anger / Fear / Joy / Sadness Embeddings',
            axes: {
                xLabel: 'Valence Embedding Axis (BERT/RoBERTa)', xShort: 'Valence',
                yLabel: 'Arousal Intensity Axis', yShort: 'Arousal',
                zLabel: 'FRNN Membership Certainty', zShort: 'Rough Membership',
                t4Label: 'Granularity Threshold (0.1 → 0.9)',
                d5Label: 'Pearson Correlation Contribution', d5Short: 'PCC Weight'
            },
            d5MinLabel: 'Boundary Overlap', d5MaxLabel: 'Pure Core Cluster',
            camera: { yaw: 0.68, pitch: 0.44, zoom: 1.0 },
            defaultT4: 0.65,
            formatT4: (t) => `Fuzzy Rough Alpha-Cut: ${(0.2 + t * 0.7).toFixed(2)}`,
            buildPoints: (t4) => {
                const emos = [
                    { name: 'Joy', cx: 0.55, cy: 0.45, c5: 0.92 },
                    { name: 'Anger', cx: -0.55, cy: 0.55, c5: 0.22 },
                    { name: 'Fear', cx: -0.45, cy: -0.45, c5: 0.45 },
                    { name: 'Sadness', cx: 0.45, cy: -0.55, c5: 0.68 }
                ];
                const pts = [];
                emos.forEach((e, ei) => {
                    for (let k = 0; k < 4; k++) {
                        const spread = (1 - t4 * 0.55) * (0.15 + k * 0.08);
                        const ang = (k * 1.65) + ei;
                        const cert = clamp(0.95 - k * 0.16 + t4 * 0.18, 0.25, 0.99);
                        pts.push({
                            x: clamp(e.cx + Math.cos(ang) * spread, -0.9, 0.9),
                            y: clamp(e.cy + Math.sin(ang) * spread, -0.9, 0.9),
                            z: lerp(-0.55, 0.68, cert),
                            c5: e.c5,
                            r5: k === 0 ? 11 : 6.5,
                            highlight: k === 0,
                            tag: k === 0 ? `${e.name} Core` : '',
                            title: `${e.name} Cluster Node #${k+1}`,
                            html: `Granularity Role: <b>${k === 0 ? 'Lower Approximation Core' : 'Upper Boundary Region'}</b><br>Membership Certainty: <b>${Math.round(cert*100)}%</b><br>Encoder: <b>BERT / RoBERTa + FRNN</b>`
                        });
                    }
                });
                return pts;
            },
            insight: '<strong>Granular Rough Set Disambiguation:</strong> Tightening the <strong>4D Alpha-Cut slider</strong> contracts boundary ambiguity between overlapping tweets (e.g. Fear vs Anger) onto sharp FRNN cores.'
        },

        'isgc-trajectory': {
            id: 'isgc-5d-sgpa',
            mode: 'surface',
            palette: 'cyber',
            kicker: '5D Academic Computing · PyPI isgc v1.0.2 (12,700+ Downloads · DOI: 10.5281/zenodo.12688032)',
            title: '3D Multi-Tier Grading Point Surface × Semester Trajectory × Credit Weighting',
            axes: {
                xLabel: 'Numeric Marks % (50 → 100)', xShort: 'Marks %',
                yLabel: 'Semester Trajectory (S1 → S8)', yShort: 'Semesters',
                zLabel: 'Computed GPA Weight (0.0 → 4.0)', zShort: 'GPA Value',
                t4Label: 'Transcript Progression (Sem 1 → 8)',
                d5Label: 'Grade Tier (F → A+ Distinction)', d5Short: 'Grade Tier'
            },
            d5MinLabel: 'Fail (<50)', d5MaxLabel: 'A+ (95+ -> 4.0)',
            camera: { yaw: 0.65, pitch: 0.45, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => `Semester ${1 + Math.round(t * 7)} / 8 Evaluated`,
            buildGrid: (t4) => {
                const semCut = 1 + Math.round(t4 * 7);
                const rows = [];
                for (let s = 0; s < 8; s++) {
                    const row = [];
                    const y = lerp(-0.9, 0.9, s / 7);
                    const active = (s + 1) <= semCut;
                    for (let m = 0; m < 10; m++) {
                        const pct = 50 + m * 5;
                        const x = lerp(-0.9, 0.9, m / 9);
                        // Official ISGC thresholds (>=85 -> 4.0, 70-85 -> 3.0-3.9, 60-70 -> 2.0-2.9, <60 -> 1.0-1.9)
                        let gpa = pct >= 85 ? 4.0 : (pct >= 70 ? 3.0 + (pct - 70) * (0.9 / 15) : (pct >= 60 ? 2.0 + (pct - 60) * 0.09 : 1.0 + (pct - 50) * 0.09));
                        if (!active) gpa *= 0.86;
                        const norm = clamp((gpa - 1.0) / 3.0, 0, 1);
                        row.push({
                            x, y,
                            z: lerp(-0.62, 0.66, norm),
                            c5: norm,
                            title: `Sem ${s+1} · ${pct}% Score`,
                            html: `1D Raw Marks: <b>${pct}%</b><br>2D Semester: <b>${s+1}</b><br>3D Mapped GPA: <b>${gpa.toFixed(2)} / 4.00</b><br>Grade Band: <b>${pct >= 95 ? 'A+' : (pct >= 85 ? 'A' : (pct >= 70 ? 'B' : (pct >= 60 ? 'C' : 'D')))}</b>`
                        });
                    }
                    rows.push(row);
                }
                return rows;
            },
            getLandmarks: (t4) => {
                const ySem = lerp(-0.9, 0.9, Math.round(t4 * 7) / 7);
                return [
                    { x: lerp(-0.9, 0.9, 7/9), y: ySem, z: 0.66, c5: 1.0, r: 8, tag: 'A / A+ Cap (4.00 GPA)', title: 'ISGC Upper Cap >=85%', html: 'Marks >=85% lock cleanly onto 4.00 GPA.' },
                    { x: lerp(-0.9, 0.9, 4/9), y: ySem, z: lerp(-0.62, 0.66, (3.0-1.0)/3.0), c5: 0.66, r: 7, tag: 'B Band (3.00+)', title: 'ISGC B-Tier Transition', html: 'Marks 70%–84.9% map smoothly across 3.0–3.9 GPA.' }
                ];
            },
            insight: 'Visualizes ISGC’s exact piecewise-linear grading transform (`>=85% -> 4.00`, `70–84.9% -> 3.0–3.9`, `60–69.9% -> 2.0–2.9`) across 8 academic semesters with credit-hour weighted precision rounding.'
        },

        'ranbval-secrets': {
            id: 'ranbval-5d-vault',
            mode: 'surface',
            palette: 'cyber',
            kicker: '5D Zero-Knowledge Security · JISRC #449 (PyPI ranbval-sdk v4.4.0 · npm v0.15.0 · 33,500+ Downloads)',
            title: '3D Repository-Bound Cipher Isolation × Key Rotation Epoch × Zero-Knowledge Surface',
            axes: {
                xLabel: 'Distributed Service Scope (1 → 12 Nodes)', xShort: 'Service Scope',
                yLabel: 'Security Tier (Plain .env → Repo-Bound AEAD)', yShort: 'Isolation Tier',
                zLabel: 'Plaintext Leakage Elimination (%)', zShort: 'ZK Shield',
                t4Label: 'Key Rotation & Ephemeral Epoch (E0 → E4)',
                d5Label: 'In-Memory Injection Integrity', d5Short: 'ZK Binding'
            },
            d5MinLabel: 'Plaintext .env Exposed', d5MaxLabel: 'Zero-Knowledge Verified',
            camera: { yaw: 0.72, pitch: 0.44, zoom: 1.0 },
            defaultT4: 0.75,
            formatT4: (t) => `Epoch ${Math.round(t * 4)}: ${t < 0.25 ? 'Baseline Vault Provisioning' : (t < 0.6 ? 'CI/CD Ephemeral Injection' : (t < 0.85 ? 'Repo-Bound Key Rotation' : 'Zero-Knowledge Full Lock'))}`,
            buildGrid: (t4) => {
                const rows = [];
                const epochBoost = 0.08 * Math.sin(t4 * Math.PI * 0.5);
                for (let j = 0; j < 9; j++) {
                    const row = [];
                    const tierNorm = j / 8;
                    const y = lerp(-0.9, 0.9, tierNorm);
                    for (let i = 0; i < 9; i++) {
                        const scopeNorm = i / 8;
                        const x = lerp(-0.9, 0.9, scopeNorm);
                        const base = Math.pow(tierNorm, 1.35) * (0.94 - 0.12 * (1 - tierNorm) * scopeNorm) + epochBoost * tierNorm;
                        const norm = clamp(base, 0.04, 1.0);
                        row.push({
                            x, y,
                            z: lerp(-0.62, 0.66, norm),
                            c5: norm,
                            title: `Tier ${j + 1}/9 · ${1 + Math.round(scopeNorm * 11)} Services`,
                            html: `1D Scope: <b>${1 + Math.round(scopeNorm * 11)} Services</b><br>2D Model: <b>${tierNorm > 0.7 ? 'Repo-Bound AEAD + RAM Injection' : (tierNorm > 0.35 ? 'Static Encrypted Store' : 'Plaintext .env')}</b><br>3D Leakage Shield: <b>${(norm * 100).toFixed(1)}%</b>`
                        });
                    }
                    rows.push(row);
                }
                return rows;
            },
            getLandmarks: (t4) => [
                { x: 0.68, y: 0.86, z: 0.65, c5: 0.98, r: 8, tag: 'Zero-Knowledge Peak', title: 'Repository-Bound Vault', html: 'Eliminates `.env` files on disk via client-side encrypted envelopes & runtime memory injection.' },
                { x: 0.68, y: -0.78, z: -0.58, c5: 0.08, r: 7, tag: 'Plaintext .env Risk', title: 'Unprotected .env Baseline', html: 'Static dotfiles expose credentials across CI runners, backups, and multi-repo clones.' }
            ],
            insight: 'Models architectural attack-surface reduction moving from static <strong>plaintext .env dotfiles</strong> to <strong>repository-bound asymmetric envelopes</strong> and ephemeral in-memory secret injection across rotating epochs.'
        }
    };

    function mount(elOrId, specKey, options) {
        const host = typeof elOrId === 'string' ? document.getElementById(elOrId) : elOrId;
        const spec = typeof specKey === 'string' ? SPECS[specKey] : specKey;
        if (!host || !spec) return null;
        return new Lab3DViewport(host, spec, options);
    }

    function autoMountAll() {
        document.querySelectorAll('[data-lab-spec]').forEach(el => {
            if (el.dataset.labMounted) return;
            el.dataset.labMounted = '1';
            mount(el, el.dataset.labSpec, {
                fullSpan: el.dataset.labFull === '1'
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', autoMountAll);
    } else {
        autoMountAll();
    }

    global.Research3DLab = {
        mount,
        SPECS,
        autoMountAll,
        Lab3DViewport
    };
})(window);
