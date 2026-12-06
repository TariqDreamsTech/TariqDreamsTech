document.addEventListener('DOMContentLoaded', () => {

    // ─── Year ─────────────────────────────────────────
    document.getElementById('year').textContent = new Date().getFullYear();

    // ─── Scroll Progress Bar ──────────────────────────
    const progressBar = document.getElementById('scroll-progress');
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        const total = document.documentElement.scrollHeight - window.innerHeight;
        progressBar.style.width = (scrolled / total * 100) + '%';
    }, { passive: true });

    // ─── Header shrink on scroll ──────────────────────
    const header = document.querySelector('.header');
    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });

    // ─── Custom Cursor ────────────────────────────────
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');
    let mouseX = 0, mouseY = 0;
    let outlineX = 0, outlineY = 0;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX; mouseY = e.clientY;
        cursorDot.style.left = mouseX + 'px';
        cursorDot.style.top = mouseY + 'px';
    });

    // Smooth outline with lerp
    function animateCursor() {
        outlineX += (mouseX - outlineX) * 0.12;
        outlineY += (mouseY - outlineY) * 0.12;
        cursorOutline.style.left = outlineX + 'px';
        cursorOutline.style.top = outlineY + 'px';
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    document.querySelectorAll('a, button, .btn, .exp-card-cell, .exp-nav-btn, .exp-page-pill, .skill-tags span, .project-card, .field-card, .field-competencies span, .lightbox-trigger').forEach(el => {
        el.addEventListener('mouseenter', () => cursorOutline.classList.add('hovered'));
        el.addEventListener('mouseleave', () => cursorOutline.classList.remove('hovered'));
    });

    // ─── Mobile Nav ───────────────────────────────────
    const menuBtn = document.querySelector('.menu-btn');
    const mobileNav = document.querySelector('.mobile-nav');
    const navOverlay = document.querySelector('.nav-overlay');

    function toggleNav(open) {
        menuBtn.classList.toggle('open', open);
        mobileNav.classList.toggle('open', open);
        navOverlay.classList.toggle('open', open);
        document.body.style.overflow = open ? 'hidden' : '';
    }

    menuBtn.addEventListener('click', () => toggleNav(!mobileNav.classList.contains('open')));
    navOverlay.addEventListener('click', () => toggleNav(false));
    mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleNav(false)));

    // ─── Active Nav on Scroll ─────────────────────────
    const navAnchors = document.querySelectorAll('.nav-links a[href^="#"], .mobile-nav a[href^="#"]');
    const sectionEls = document.querySelectorAll('section[id]');

    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navAnchors.forEach(a => {
                    a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
                });
            }
        });
    }, { threshold: 0.35 });

    sectionEls.forEach(s => navObserver.observe(s));

    // Check for PDF or Print generation mode
    const urlParams = new URLSearchParams(window.location.search);
    const isPdfMode = urlParams.has('pdf') || urlParams.has('print');
    if (isPdfMode) {
        document.documentElement.classList.add('pdf-mode');
        document.body.classList.add('pdf-mode');
    }

    // ─── View Mode Toggle (Technical vs Plain English) ───
    let currentMode = 'tech';
    try {
        currentMode = localStorage.getItem('portfolio_view_mode') || 'tech';
    } catch (e) {}

    function setViewMode(mode) {
        currentMode = mode;
        const isNT = mode === 'nt';
        document.body.classList.toggle('nt-mode', isNT);
        try {
            localStorage.setItem('portfolio_view_mode', mode);
        } catch (e) {}

        document.querySelectorAll('.vt-btn').forEach(btn => {
            const btnMode = btn.getAttribute('data-mode');
            if (btnMode === mode) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    document.querySelectorAll('.vt-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const mode = btn.getAttribute('data-mode');
            if (mode) {
                setViewMode(mode);
                try {
                    localStorage.setItem('portfolio_view_mode_chosen', 'true');
                } catch (e) {}
            }
        });
    });

    // Apply saved mode on start
    setViewMode(currentMode);

    // ─── Welcome Mode Selection Modal ─────────────────
    const modeModal = document.getElementById('modeModalOverlay');
    let hasChosenMode = false;
    try {
        hasChosenMode = localStorage.getItem('portfolio_view_mode_chosen') === 'true';
    } catch (e) {}

    function openModeModal() {
        if (!modeModal) return;
        modeModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function closeModeModal() {
        if (!modeModal) return;
        modeModal.classList.add('hidden');
        document.body.style.overflow = '';
    }

    if (!hasChosenMode && modeModal && !isPdfMode) {
        openModeModal();
    } else if (modeModal) {
        closeModeModal();
    }

    if (modeModal) {
        modeModal.querySelectorAll('[data-select-mode]').forEach(card => {
            card.addEventListener('click', (e) => {
                const selectedMode = card.getAttribute('data-select-mode');
                if (selectedMode) {
                    setViewMode(selectedMode);
                    try {
                        localStorage.setItem('portfolio_view_mode_chosen', 'true');
                    } catch (e) {}
                    closeModeModal();
                }
            });
        });
    }

    // ─── Hero Role Display ───────────────────────────
    const roleEl = document.querySelector('.hero-role');
    if (roleEl && isPdfMode) {
        roleEl.textContent = 'AI/ML Engineer | Forward Deployed Engineer';
    }

    // ─── Experience Grid Pagination (9 per page) ──────
    const expCells = document.querySelectorAll('.experience-grid .exp-card-cell');
    const expPrevBtn = document.getElementById('exp-prev-btn');
    const expNextBtn = document.getElementById('exp-next-btn');
    const expPagePills = document.querySelectorAll('.exp-page-pill');
    const expPageRange = document.getElementById('exp-page-range');
    const expTotalCount = document.getElementById('exp-total-count');

    if (expCells.length) {
        const itemsPerPage = 9;
        const totalItems = expCells.length;
        const totalPages = Math.ceil(totalItems / itemsPerPage);
        let currentPage = 1;

        if (expTotalCount) expTotalCount.textContent = totalItems;

        function renderExpPage(page, shouldScroll) {
            currentPage = page;
            const start = (page - 1) * itemsPerPage;
            const end = Math.min(start + itemsPerPage, totalItems);

            expCells.forEach((cell, index) => {
                if (index >= start && index < end) {
                    cell.style.display = 'block';
                    setTimeout(() => {
                        cell.classList.add('visible');
                        cell.style.opacity = '1';
                        cell.style.transform = 'translateY(0)';
                    }, (index - start) * 35);
                } else {
                    cell.style.display = 'none';
                    cell.classList.remove('visible');
                    cell.style.opacity = '0';
                    cell.style.transform = 'translateY(16px)';
                    cell.classList.remove('is-expanded');
                }
            });

            if (expPageRange) {
                expPageRange.textContent = `${start + 1}–${end}`;
            }

            if (expPrevBtn) expPrevBtn.disabled = (currentPage === 1);
            if (expNextBtn) expNextBtn.disabled = (currentPage === totalPages);

            expPagePills.forEach(pill => {
                const pageNum = parseInt(pill.getAttribute('data-page'), 10);
                if (pageNum === currentPage) {
                    pill.classList.add('active');
                } else {
                    pill.classList.remove('active');
                }
            });

            if (shouldScroll) {
                const expSec = document.getElementById('experience');
                if (expSec) {
                    expSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        }

        if (isPdfMode) {
            // PDF Generation Mode: Display ALL 23 experiences simultaneously
            expCells.forEach(cell => {
                cell.style.display = 'flex';
                cell.style.opacity = '1';
                cell.style.transform = 'none';
                cell.classList.add('visible');
            });
            const expPagination = document.querySelector('.exp-pagination-container');
            if (expPagination) expPagination.style.display = 'none';
        } else {
            // Normal Browser View: Enable 9-item pagination
            if (expPrevBtn) {
                expPrevBtn.addEventListener('click', () => {
                    if (currentPage > 1) renderExpPage(currentPage - 1, true);
                });
            }
            if (expNextBtn) {
                expNextBtn.addEventListener('click', () => {
                    if (currentPage < totalPages) renderExpPage(currentPage + 1, true);
                });
            }
            expPagePills.forEach(pill => {
                pill.addEventListener('click', () => {
                    const page = parseInt(pill.getAttribute('data-page'), 10);
                    if (page && page !== currentPage) {
                        renderExpPage(page, true);
                    }
                });
            });

            // Tap/click to toggle expanded state on touch/mobile
            expCells.forEach(cell => {
                cell.addEventListener('click', (e) => {
                    if (e.target.tagName === 'A' || e.target.closest('a')) return;
                    const wasExpanded = cell.classList.contains('is-expanded');
                    expCells.forEach(c => {
                        if (c !== cell) c.classList.remove('is-expanded');
                    });
                    if (!wasExpanded) {
                        cell.classList.add('is-expanded');
                    } else {
                        cell.classList.remove('is-expanded');
                    }
                });
            });

            // Initialize Page 1
            renderExpPage(1, false);
        }

        // Print preparation: Show all 23 experiences on print
        window.addEventListener('beforeprint', () => {
            expCells.forEach(cell => {
                cell.style.display = 'flex';
                cell.style.opacity = '1';
                cell.style.transform = 'none';
            });
            document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
        });

        window.addEventListener('afterprint', () => {
            if (!isPdfMode) renderExpPage(currentPage, false);
        });
    }

    // ─── Scroll Reveal ────────────────────────────────
    const revealEls = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => entry.target.classList.add('visible'), i * 60);
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    revealEls.forEach(el => revealObserver.observe(el));

    // ─── Sticky 1-by-1 Scroll Stat Spotlight + Kinetic Canvas ─────
    (function initStatSpotlight() {
        const section = document.getElementById('achievements');
        const frame = document.getElementById('statSpotlightFrame');
        if (!section || !frame) return;

        const slides = [...section.querySelectorAll('.spotlight-slide')];
        const pills = [...section.querySelectorAll('.spot-pill')];
        const prevBtn = document.getElementById('spotPrevBtn');
        const nextBtn = document.getElementById('spotNextBtn');
        const stageEl = section.querySelector('.spotlight-stage');
        const badge = document.getElementById('spotCounterBadge');
        const hudCode = document.getElementById('spotHudCode');
        const progressFill = document.getElementById('spotProgressFill');
        const canvas = document.getElementById('spotKineticCanvas');
        const total = slides.length;
        let currentIdx = -1;
        let numTimer = null;
        let curAccent = '#ffba49';
        let curSec = '#34d399';
        let transitionT = 1;
        let pointerX = 0.62;
        let pointerY = 0.46;
        let inView = true;
        let jumpLockUntil = 0;
        let scheduleCanvasDraw = null;

        function hexToRgb(hex) {
            const h = (hex || '#ffba49').replace('#', '');
            const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
            const n = parseInt(full, 16);
            return Number.isNaN(n) ? [255, 186, 73] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }

        function rgba(rgb, a) {
            return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
        }

        function animateBigNumber(slideEl) {
            const numEl = slideEl.querySelector('.spot-big-num[data-target]');
            if (!numEl) return;
            const target = parseInt(numEl.dataset.target, 10);
            const suffix = numEl.dataset.suffix || '';
            if (isNaN(target)) return;
            if (numTimer) cancelAnimationFrame(numTimer);
            const useCommas = target >= 1000;
            const t0 = performance.now();
            const dur = 420;
            const tick = (now) => {
                const u = Math.min(1, (now - t0) / dur);
                const eased = 1 - Math.pow(1 - u, 3);
                const val = Math.round(target * eased);
                numEl.textContent = (useCommas ? val.toLocaleString() : String(val)) + suffix;
                if (u < 1) numTimer = requestAnimationFrame(tick);
            };
            numTimer = requestAnimationFrame(tick);
        }

        function setStep(idx) {
            if (idx === currentIdx) return;
            currentIdx = idx;
            transitionT = 0;
            const slide = slides[idx];
            curAccent = slide.dataset.accent || '#ffba49';
            curSec = slide.dataset.sec || '#ff6b6b';
            frame.style.setProperty('--spot-accent', curAccent);
            frame.style.setProperty('--spot-sec', curSec);
            if (badge) badge.textContent = `0${idx + 1} / 0${total}`;
            if (hudCode && slide.dataset.code) hudCode.textContent = slide.dataset.code;

            slides.forEach((s, i) => {
                s.classList.toggle('is-active', i === idx);
                s.classList.toggle('is-past', i < idx);
            });
            pills.forEach((p, i) => p.classList.toggle('is-active', i === idx));
            animateBigNumber(slide);
            if (scheduleCanvasDraw) scheduleCanvasDraw();
        }

        const trackEl = document.getElementById('achievementsTrack') || section;
        const pinEl = section.querySelector('.achievements-sticky-pin');
        function stickyOffset() {
            return window.innerWidth <= 768 ? 64 : 74;
        }

        function onScroll() {
            const rect = trackEl.getBoundingClientRect();
            const pinH = pinEl ? pinEl.offsetHeight : window.innerHeight;
            const scrollable = Math.max(1, trackEl.offsetHeight - pinH);
            const traveled = Math.max(0, Math.min(scrollable, stickyOffset() - rect.top));
            const frac = scrollable > 0 ? traveled / scrollable : 0;
            if (progressFill) progressFill.style.width = `${(frac * 100).toFixed(1)}%`;
            if (performance.now() < jumpLockUntil) return;
            const idx = Math.min(total - 1, Math.floor(frac * total));
            setStep(idx);
        }

        function jumpToStep(idx) {
            jumpLockUntil = performance.now() + 850;
            const secTop = window.scrollY + trackEl.getBoundingClientRect().top;
            const pinH = pinEl ? pinEl.offsetHeight : window.innerHeight;
            const scrollable = Math.max(1, trackEl.offsetHeight - pinH);
            const targetY = Math.max(0, secTop - stickyOffset() + ((idx + 0.5) / total) * scrollable);
            window.scrollTo({ top: targetY, behavior: 'smooth' });
            setStep(idx);
        }

        pills.forEach((btn, idx) => {
            btn.addEventListener('click', () => jumpToStep(idx));
            btn.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    const next = (idx + 1) % total;
                    pills[next].focus();
                    jumpToStep(next);
                } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const prev = (idx - 1 + total) % total;
                    pills[prev].focus();
                    jumpToStep(prev);
                }
            });
        });

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                jumpToStep((currentIdx - 1 + total) % total);
            });
        }
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                jumpToStep((currentIdx + 1) % total);
            });
        }
        if (stageEl) {
            let touchX = 0;
            let touchY = 0;
            stageEl.addEventListener('touchstart', (e) => {
                if (e.touches.length !== 1) return;
                touchX = e.touches[0].clientX;
                touchY = e.touches[0].clientY;
            }, { passive: true });
            stageEl.addEventListener('touchend', (e) => {
                if (e.changedTouches.length !== 1) return;
                const dx = e.changedTouches[0].clientX - touchX;
                const dy = e.changedTouches[0].clientY - touchY;
                if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.25) {
                    jumpToStep(dx < 0 ? (currentIdx + 1) % total : (currentIdx - 1 + total) % total);
                }
            }, { passive: true });
        }

        frame.addEventListener('pointermove', (e) => {
            if (window.innerWidth <= 900) return;
            const r = frame.getBoundingClientRect();
            const nx = (e.clientX - r.left) / Math.max(1, r.width);
            const ny = (e.clientY - r.top) / Math.max(1, r.height);
            pointerX = nx;
            pointerY = ny;
            frame.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
            frame.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);
            frame.style.setProperty('--tilt-x', `${((0.5 - ny) * 2.2).toFixed(2)}deg`);
            frame.style.setProperty('--tilt-y', `${((nx - 0.5) * 2.4).toFixed(2)}deg`);
        }, { passive: true });

        frame.addEventListener('pointerleave', () => {
            frame.style.setProperty('--tilt-x', '0deg');
            frame.style.setProperty('--tilt-y', '0deg');
        });

        // ─── Ambient Bespoke Telemetry Canvas Engine ─────────────
        if (canvas && canvas.getContext) {
            const ctx = canvas.getContext('2d');
            let dpr = Math.min(2, window.devicePixelRatio || 1);
            let cw = 0;
            let ch = 0;

            function resizeCanvas() {
                const rect = canvas.getBoundingClientRect();
                dpr = Math.min(2, window.devicePixelRatio || 1);
                cw = Math.max(300, Math.round(rect.width));
                ch = Math.max(200, Math.round(rect.height));
                canvas.width = Math.round(cw * dpr);
                canvas.height = Math.round(ch * dpr);
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            }

            if ('IntersectionObserver' in window) {
                new IntersectionObserver((entries) => {
                    inView = entries[0].isIntersecting;
                }, { threshold: 0.02 }).observe(section);
            }

            function drawPackagesCurve(t, cx, cy, R, aRgb, sRgb) {
                const startX = cx - R * 1.45;
                const endX = cx + R * 1.15;
                const baseY = cy + R * 0.68;
                const span = endX - startX;
                const pts = [];
                for (let i = 0; i <= 28; i++) {
                    const u = i / 28;
                    const wave = Math.sin(u * 4.5 - t * 1.6) * 0.08 + Math.cos(u * 9 + t) * 0.025;
                    const lift = Math.pow(u, 1.55) * 0.88 + wave;
                    pts.push([startX + u * span, cy + R * 0.56 - lift * R * 1.1]);
                }
                const areaG = ctx.createLinearGradient(cx, cy - R * 0.6, cx, baseY);
                areaG.addColorStop(0, rgba(aRgb, 0.22));
                areaG.addColorStop(1, rgba(sRgb, 0.0));
                ctx.beginPath();
                pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
                ctx.lineTo(endX, baseY);
                ctx.lineTo(startX, baseY);
                ctx.closePath();
                ctx.fillStyle = areaG;
                ctx.fill();

                ctx.beginPath();
                pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
                const lineG = ctx.createLinearGradient(startX, cy, endX, cy - R);
                lineG.addColorStop(0, rgba(sRgb, 0.16));
                lineG.addColorStop(0.55, rgba(aRgb, 0.78));
                lineG.addColorStop(1, rgba(sRgb, 0.96));
                ctx.strokeStyle = lineG;
                ctx.lineWidth = 2.2;
                ctx.stroke();

                pts.forEach((p, i) => {
                    if (i % 7 !== 0 && i !== 28) return;
                    const pulse = 3 + Math.sin(t * 3 + i) * 1.1;
                    ctx.beginPath();
                    ctx.arc(p[0], p[1], pulse, 0, Math.PI * 2);
                    ctx.fillStyle = rgba(i === 28 ? sRgb : aRgb, 0.9);
                    ctx.fill();
                });
            }

            function drawLeetcodeRadar(t, cx, cy, R, aRgb, sRgb) {
                const specs = [
                    { r: R * 0.92, ratio: 0.68, speed: 0.42, rgb: aRgb },
                    { r: R * 0.68, ratio: 0.48, speed: -0.58, rgb: sRgb },
                    { r: R * 0.44, ratio: 0.34, speed: 0.85, rgb: [255, 255, 255] }
                ];
                specs.forEach((sp, i) => {
                    ctx.beginPath();
                    ctx.arc(cx, cy, sp.r, 0, Math.PI * 2);
                    ctx.strokeStyle = rgba(sp.rgb, 0.1);
                    ctx.lineWidth = 1;
                    ctx.stroke();

                    const start = t * sp.speed + i * 1.4;
                    const arcLen = Math.PI * 2 * sp.ratio;
                    ctx.beginPath();
                    ctx.arc(cx, cy, sp.r, start, start + arcLen);
                    ctx.strokeStyle = rgba(sp.rgb, 0.68);
                    ctx.lineWidth = 2.2;
                    ctx.stroke();

                    const nx = cx + Math.cos(start + arcLen) * sp.r;
                    const ny = cy + Math.sin(start + arcLen) * sp.r;
                    ctx.beginPath();
                    ctx.arc(nx, ny, 3.6, 0, Math.PI * 2);
                    ctx.fillStyle = rgba(sp.rgb, 0.95);
                    ctx.fill();
                });
            }

            function drawSystemsCube3D(t, cx, cy, R, aRgb, sRgb) {
                const size = R * 0.62;
                const verts = [
                    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
                    [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
                ];
                const edges = [
                    [0, 1], [1, 2], [2, 3], [3, 0],
                    [4, 5], [5, 6], [6, 7], [7, 4],
                    [0, 4], [1, 5], [2, 6], [3, 7], [0, 6], [2, 4]
                ];
                const ay = t * 0.55 + (pointerX - 0.5) * 0.6;
                const ax = 0.52 + Math.sin(t * 0.38) * 0.2 + (pointerY - 0.5) * 0.4;
                const proj = verts.map(([vx, vy, vz]) => {
                    const x1 = vx * Math.cos(ay) - vz * Math.sin(ay);
                    const z1 = vx * Math.sin(ay) + vz * Math.cos(ay);
                    const y2 = vy * Math.cos(ax) - z1 * Math.sin(ax);
                    const z2 = vy * Math.sin(ax) + z1 * Math.cos(ax);
                    const s = 3.2 / (3.2 - z2 * 0.55);
                    return [cx + x1 * size * s, cy + y2 * size * s, z2];
                });
                edges.forEach(([a, b], idx) => {
                    ctx.beginPath();
                    ctx.moveTo(proj[a][0], proj[a][1]);
                    ctx.lineTo(proj[b][0], proj[b][1]);
                    ctx.strokeStyle = rgba(idx >= 12 ? sRgb : aRgb, idx >= 12 ? 0.32 : 0.46);
                    ctx.lineWidth = idx >= 12 ? 1 : 1.5;
                    ctx.stroke();
                });
                proj.forEach(([px, py, pz]) => {
                    ctx.beginPath();
                    ctx.arc(px, py, pz > 0 ? 3.4 : 2.1, 0, Math.PI * 2);
                    ctx.fillStyle = rgba(pz > 0 ? aRgb : sRgb, pz > 0 ? 0.9 : 0.45);
                    ctx.fill();
                });
            }

            function drawKaggleMesh(t, cx, cy, R, aRgb, sRgb) {
                const rows = 9;
                const cols = 15;
                for (let r = 0; r < rows; r++) {
                    ctx.beginPath();
                    for (let c = 0; c <= cols; c++) {
                        const u = c / cols;
                        const v = r / (rows - 1);
                        const x = cx - R * 1.25 + u * R * 2.4 + (v - 0.5) * R * 0.45;
                        const peak = Math.sin(u * 5 + t * 1.2 + v * 2.5) * Math.cos(v * 4 - t * 0.7);
                        const y = cy + (v - 0.5) * R * 1.15 - peak * R * 0.24;
                        if (c === 0) ctx.moveTo(x, y);
                        else ctx.lineTo(x, y);
                    }
                    ctx.strokeStyle = rgba(r % 2 === 0 ? aRgb : sRgb, 0.16 + (r / rows) * 0.42);
                    ctx.lineWidth = 1.25;
                    ctx.stroke();
                }
            }

            function drawAstrolabe(t, cx, cy, R, aRgb, sRgb) {
                for (let ring = 0; ring < 3; ring++) {
                    const rr = R * (0.45 + ring * 0.26);
                    const ticks = 18 + ring * 10;
                    const rot = t * (ring % 2 === 0 ? 0.26 : -0.34);
                    ctx.beginPath();
                    ctx.arc(cx, cy, rr, 0, Math.PI * 2);
                    ctx.strokeStyle = rgba(ring === 1 ? sRgb : aRgb, 0.18);
                    ctx.lineWidth = 1;
                    ctx.stroke();
                    for (let k = 0; k < ticks; k++) {
                        const a = rot + (k / ticks) * Math.PI * 2;
                        const len = k % 3 === 0 ? 9 : 4;
                        ctx.beginPath();
                        ctx.moveTo(cx + Math.cos(a) * (rr - len), cy + Math.sin(a) * (rr - len));
                        ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
                        ctx.strokeStyle = rgba(k % 3 === 0 ? aRgb : sRgb, k % 3 === 0 ? 0.65 : 0.28);
                        ctx.lineWidth = k % 3 === 0 ? 1.6 : 1;
                        ctx.stroke();
                    }
                }
            }

            function drawConstellation(t, cx, cy, R, aRgb, sRgb) {
                const nodes = [];
                for (let i = 0; i < 6; i++) {
                    const a = t * 0.25 + (i / 6) * Math.PI * 2;
                    const rr = R * (0.64 + 0.24 * Math.sin(i * 2.1 + t * 0.8));
                    nodes.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.82]);
                }
                nodes.forEach((p, i) => {
                    ctx.beginPath();
                    ctx.moveTo(cx, cy);
                    ctx.lineTo(p[0], p[1]);
                    ctx.strokeStyle = rgba(sRgb, 0.26);
                    ctx.lineWidth = 1;
                    ctx.stroke();

                    const nxt = nodes[(i + 1) % nodes.length];
                    ctx.beginPath();
                    ctx.moveTo(p[0], p[1]);
                    ctx.lineTo(nxt[0], nxt[1]);
                    ctx.strokeStyle = rgba(aRgb, 0.36);
                    ctx.lineWidth = 1.2;
                    ctx.stroke();
                });
                nodes.forEach((p, i) => {
                    ctx.beginPath();
                    ctx.arc(p[0], p[1], 3.8 + (i % 2), 0, Math.PI * 2);
                    ctx.fillStyle = rgba(i % 2 === 0 ? aRgb : sRgb, 0.92);
                    ctx.fill();
                });
                ctx.beginPath();
                ctx.arc(cx, cy, 5.2, 0, Math.PI * 2);
                ctx.fillStyle = rgba(aRgb, 0.9);
                ctx.fill();
            }

            const drawers = [
                drawPackagesCurve,
                drawLeetcodeRadar,
                drawSystemsCube3D,
                drawKaggleMesh,
                drawAstrolabe,
                drawConstellation
            ];

            const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            function drawOneFrame(now) {
                if (inView && cw > 0 && ch > 0) {
                    const t = reduceMotion ? 0 : now * 0.001;
                    transitionT = reduceMotion ? 1 : Math.min(1, transitionT + 0.045);
                    ctx.clearRect(0, 0, cw, ch);
                    const aRgb = hexToRgb(curAccent);
                    const sRgb = hexToRgb(curSec);
                    const cx = cw * (cw < 580 ? 0.5 : 0.60) + (pointerX - 0.5) * 18;
                    const cy = ch * 0.49 + (pointerY - 0.5) * 14;
                    const R = Math.min(cw, ch) * 0.41;

                    ctx.save();
                    ctx.shadowColor = rgba(aRgb, 0.55);
                    ctx.shadowBlur = 10;
                    ctx.globalAlpha = 0.42 + 0.58 * transitionT;
                    const idx = Math.max(0, Math.min(drawers.length - 1, currentIdx));
                    drawers[idx](t, cx, cy, R, aRgb, sRgb);
                    ctx.restore();
                }
                if (!reduceMotion) requestAnimationFrame(drawOneFrame);
            }

            if (reduceMotion) {
                scheduleCanvasDraw = () => requestAnimationFrame(() => drawOneFrame(0));
            }
            window.addEventListener('resize', () => {
                resizeCanvas();
                if (reduceMotion) drawOneFrame(0);
            });
            resizeCanvas();
            requestAnimationFrame(drawOneFrame);
        }

        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    onScroll();
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
        window.addEventListener('resize', onScroll);
        setStep(0);
        onScroll();
    })();

    // ─── International Clients: Natural Earth 2D Atlas & 3D Globe ─
    (function initGlobalClientsMap() {
        const hud = document.getElementById('clientsMapHud');
        const trackEl = document.getElementById('clientsMapTrack');
        const pinEl = document.querySelector('.clients-sticky-pin');
        const canvas = document.getElementById('clientsMapCanvas');
        const countries = Array.isArray(window.WORLD_COUNTRIES_110M) ? window.WORLD_COUNTRIES_110M : [];
        if (!hud || !canvas || !canvas.getContext || !countries.length) return;

        const projBtns = [...hud.querySelectorAll('.map-proj-btn[data-proj]')];
        const filterBtns = [...hud.querySelectorAll('.map-filter-btn[data-region]')];
        const timelineStops = [...hud.querySelectorAll('.timeline-stop[data-hub]')];
        const stepBadge = document.getElementById('mapStepBadge');
        const inspIndexEl = document.getElementById('mapInspIndex');
        const progressFill = document.getElementById('mapProgressFill');
        const brandPills = [...document.querySelectorAll('.company-brand-pill[data-hub]')];
        const ribbonItems = [...document.querySelectorAll('.company-brand-item[data-hub]')];

        const zoomInBtn = document.getElementById('mapZoomIn');
        const zoomOutBtn = document.getElementById('mapZoomOut');
        const resetCamBtn = document.getElementById('mapResetCam');
        const readoutEl = document.getElementById('mapCountryReadout');
        const inspRegion = document.getElementById('mapInspRegion');
        const inspCoords = document.getElementById('mapInspCoords');
        const inspTitle = document.getElementById('mapInspTitle');
        const inspDesc = document.getElementById('mapInspDesc');
        const inspFirms = document.getElementById('mapInspFirms');

        // Active client nations keyed by Natural Earth ISO-N3 id
        const CLIENT_COUNTRY_INFO = {
            '840': { hub: 'usa-east', fill: 'rgba(255, 186, 73, 0.24)', stroke: 'rgba(255, 186, 73, 0.78)', badge: 'United States' },
            '862': { hub: 'venezuela', fill: 'rgba(255, 107, 107, 0.26)', stroke: 'rgba(255, 107, 107, 0.82)', badge: 'Venezuela' },
            '826': { hub: 'europe', fill: 'rgba(56, 189, 248, 0.26)', stroke: 'rgba(56, 189, 248, 0.82)', badge: 'United Kingdom' },
            '528': { hub: 'europe', fill: 'rgba(56, 189, 248, 0.28)', stroke: 'rgba(56, 189, 248, 0.85)', badge: 'Netherlands · EU' },
            '586': { hub: 'pakistan', fill: 'rgba(52, 211, 153, 0.30)', stroke: 'rgba(52, 211, 153, 0.88)', badge: 'Engineering HQ' },
            '036': { hub: 'australia', fill: 'rgba(253, 230, 138, 0.22)', stroke: 'rgba(253, 230, 138, 0.78)', badge: 'Australia' }
        };

        const HUBS = {
            'usa-east': {
                lon: -74.0, lat: 40.7, code: 'New York', region: 'americas', color: '#ffba49',
                camAtlas: { zoom: 1.85, tx: -0.27, ty: -0.17 },
                camGlobe: { lon: -58, lat: 32 },
                tag: 'NORTH AMERICA · ATLANTIC', coords: '40.7°N · 74.0°W',
                title: 'United States · East Coast',
                desc: 'Full-stack enterprise platforms across healthcare logistics, voice underwriting, legal AI, and vector retrieval.',
                firms: [
                    { name: 'Ambica International', scope: 'NetSuite ERP Sync & Healthcare Logistics Fleet', url: 'case-studies/ambica-dovetail/index.html' },
                    { name: 'Transact ULTD', scope: 'Voice AI & Automated Merchant Onboarding', url: 'case-studies/transact-ultd/index.html' },
                    { name: 'Seanz Law Firm', scope: 'Multilingual Legal Intake & Tri-DB Pipeline', url: 'case-studies/seanz-law-firm/index.html' },
                    { name: 'InstaMailAI', scope: 'MongoDB HNSW Vector Search & RAG Email Engine', url: 'case-studies/instamail-ai/index.html' },
                    { name: 'Savvy Programmers', scope: 'Production SaaS & Full-Stack Delivery' },
                    { name: 'LLHAM', scope: 'Enterprise AI Workflow Automation' },
                    { name: 'NVIT', scope: 'Scalable Cloud Microservice Infrastructure' }
                ]
            },
            'usa-west': {
                lon: -120.5, lat: 37.3, code: 'San Francisco', region: 'americas', color: '#ff9f43',
                camAtlas: { zoom: 1.95, tx: -0.36, ty: -0.15 },
                camGlobe: { lon: -98, lat: 34 },
                tag: 'NORTH AMERICA · PACIFIC', coords: '37.3°N · 120.5°W',
                title: 'United States · West Coast',
                desc: 'High-throughput vector search platforms, cloud data lakes, and automated AWS analytics infrastructure.',
                firms: [
                    { name: '2456.ai', scope: '5,000+ Tool Semantic Discovery & DAG Platform', url: 'case-studies/2456-ai-platform/index.html' },
                    { name: 'QPharma', scope: 'AWS Glue Pharma Data Lake & Automated ETL', url: 'case-studies/qpharma-data-platform/index.html' },
                    { name: 'Artilence', scope: 'AI Microservices & Asynchronous Inference Stack' }
                ]
            },
            venezuela: {
                lon: -66.9, lat: 10.5, code: 'Caracas · VE', region: 'americas', color: '#ff6b6b',
                camAtlas: { zoom: 2.0, tx: -0.25, ty: 0.04 },
                camGlobe: { lon: -55, lat: 12 },
                tag: 'LATIN AMERICA · CARIBBEAN', coords: '10.5°N · 66.9°W',
                title: 'Venezuela · Systems Partner',
                desc: 'Self-hosted Linux VPS cloud automation fleet running 57 AI pipelines with multi-CRM syndication.',
                firms: [
                    { name: 'hddisenos', scope: '57-Pipeline Coolify Cloud & Multimodal AI Fleet', url: 'case-studies/hddisenos-automation/index.html' }
                ]
            },
            europe: {
                lon: 0.4, lat: 51.8, code: 'London · NL', region: 'emea', color: '#38bdf8',
                camAtlas: { zoom: 2.05, tx: 0.06, ty: -0.22 },
                camGlobe: { lon: 18, lat: 46 },
                tag: 'EUROPE & UK · FINTECH & OSS', coords: '51.8°N · 0.4°E',
                title: 'United Kingdom & Europe',
                desc: 'Cross-border cloud financial automation for UK & EU clients alongside open-source cryptographic infrastructure.',
                firms: [
                    { name: 'Volvexer UK & EU', scope: 'AI Bookkeeping, Tax & Cloud Accounting Platform', url: 'https://www.volvexer.com/', external: true },
                    { name: 'NLnet Ecosystem', scope: 'Open-Source Cryptographic Security Standards', url: '#awards' }
                ]
            },
            pakistan: {
                lon: 71.5, lat: 31.2, code: 'Pakistan HQ', region: 'emea', color: '#34d399', isHQ: true,
                camAtlas: { zoom: 1.8, tx: 0.25, ty: -0.14 },
                camGlobe: { lon: 62, lat: 28 },
                tag: 'ENGINEERING HQ · SOUTH ASIA', coords: '31.2°N · 71.5°E',
                title: 'Pakistan · Engineering Base',
                desc: 'Origin R&D headquarters building zero-trust secrets vaults, core FinTech engines, and autonomous AI & ROS2 systems.',
                firms: [
                    { name: 'Ranbval HQ', scope: 'Zero-Trust Secrets SDK & 16-Pillar Super-App', url: 'case-studies/ranbval-social/index.html' },
                    { name: 'Volvexer', scope: 'Global Automated Accounting & Financial SaaS', url: 'https://www.volvexer.com/', external: true },
                    { name: 'AI & Robotics Lab', scope: 'ROS2 Navigation & Byzantine Federated Vision', url: 'case-studies/robust-federated-perception/index.html' }
                ]
            },
            australia: {
                lon: 149.1, lat: -33.9, code: 'Sydney · AU', region: 'apac', color: '#fde68a',
                camAtlas: { zoom: 1.9, tx: 0.38, ty: 0.19 },
                camGlobe: { lon: 124, lat: -18 },
                tag: 'ASIA PACIFIC · FINTECH', coords: '33.9°S · 149.1°E',
                title: 'Australia · Cloud Finance',
                desc: 'Automated reconciliation, tax compliance, and live financial reporting powered globally by Volvexer.',
                firms: [
                    { name: 'Volvexer AU', scope: 'AI Bookkeeping & Cloud Tax Operations', url: 'https://www.volvexer.com/', external: true }
                ]
            }
        };

        const ROUTES = [
            ['pakistan', 'usa-east'],
            ['pakistan', 'usa-west'],
            ['pakistan', 'venezuela'],
            ['pakistan', 'europe'],
            ['pakistan', 'australia']
        ];

        // Equal Earth polynomial constants (Savric et al., 2018)
        const EE_A1 = 1.340264;
        const EE_A2 = -0.081106;
        const EE_A3 = 0.000893;
        const EE_A4 = 0.003796;
        const EE_M = Math.sqrt(3) / 2;
        const RAD = Math.PI / 180;
        const DEG = 180 / Math.PI;

        let viewMode = 'globe'; // 'atlas' | 'globe'
        let activeHub = 'usa-east';
        let activeRegion = 'all';
        let highlightFirm = '';
        let hoverCountry = null;
        let hoverHubKey = '';

        // Camera state & smooth interpolation targets
        let cam = { zoom: 1.0, tx: 0, ty: 0, gLon: -14, gLat: 24 };
        let targetCam = { zoom: 1.0, tx: 0, ty: 0, gLon: -14, gLat: 24 };
        let autoSpin = true;
        let isDragging = false;
        let dragMoved = false;
        let lastPtr = { x: 0, y: 0 };

        let cw = 0;
        let ch = 0;
        let dpr = 1;
        let inView = true;
        let renderedPins = [];
        const ctx = canvas.getContext('2d');
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function equalEarthXY(lonDeg, latDeg) {
            const lam = lonDeg * RAD;
            const phi = latDeg * RAD;
            const sinTheta = Math.max(-1, Math.min(1, EE_M * Math.sin(phi)));
            const th = Math.asin(sinTheta);
            const t2 = th * th;
            const t6 = t2 * t2 * t2;
            const denom = EE_A1 + 3 * EE_A2 * t2 + 7 * EE_A3 * t6 + 9 * EE_A4 * t6 * t2;
            return [
                (2 * Math.sqrt(3) * lam * Math.cos(th)) / (3 * denom),
                th * (EE_A1 + EE_A2 * t2 + EE_A3 * t6 + EE_A4 * t6 * t2)
            ];
        }

        function invEqualEarth(x, y) {
            let th = y / EE_A1;
            for (let i = 0; i < 5; i++) {
                const t2 = th * th;
                const t6 = t2 * t2 * t2;
                const fy = th * (EE_A1 + EE_A2 * t2 + EE_A3 * t6 + EE_A4 * t6 * t2) - y;
                const dy = EE_A1 + 3 * EE_A2 * t2 + 7 * EE_A3 * t6 + 9 * EE_A4 * t6 * t2;
                th -= fy / dy;
            }
            const t2 = th * th;
            const t6 = t2 * t2 * t2;
            const dy = EE_A1 + 3 * EE_A2 * t2 + 7 * EE_A3 * t6 + 9 * EE_A4 * t6 * t2;
            const cosT = Math.cos(th);
            if (Math.abs(cosT) < 1e-6) return null;
            const lam = (3 * x * dy) / (2 * Math.sqrt(3) * cosT);
            const s = Math.sin(th) / EE_M;
            if (Math.abs(s) > 1 || Math.abs(lam) > Math.PI) return null;
            return [lam * DEG, Math.asin(s) * DEG];
        }

        function atlasMetrics() {
            const baseS = Math.min((cw * 0.94) / 5.42, (ch * 0.9) / 2.64) * cam.zoom;
            return {
                s: baseS,
                cx: cw * 0.5 - cam.tx * cw * cam.zoom,
                cy: ch * 0.52 - cam.ty * ch * cam.zoom
            };
        }

        function projAtlas(lon, lat, m) {
            const [ex, ey] = equalEarthXY(lon, lat);
            return [m.cx + ex * m.s, m.cy - ey * m.s];
        }

        function globeMetrics() {
            return {
                R: Math.min(cw, ch) * 0.39 * Math.min(1.85, Math.max(0.85, 0.94 + (cam.zoom - 1) * 0.45)),
                cx: cw * 0.5,
                cy: ch * 0.5,
                lam0: cam.gLon * RAD,
                phi0: cam.gLat * RAD
            };
        }

        function projGlobe(lon, lat, gm, alt = 0) {
            const lam = lon * RAD;
            const phi = lat * RAD;
            const dLam = lam - gm.lam0;
            const cosPhi = Math.cos(phi);
            const sinPhi = Math.sin(phi);
            const cosP0 = Math.cos(gm.phi0);
            const sinP0 = Math.sin(gm.phi0);
            const x3 = cosPhi * Math.sin(dLam);
            const y3 = cosP0 * sinPhi - sinP0 * cosPhi * Math.cos(dLam);
            const z3 = sinP0 * sinPhi + cosP0 * cosPhi * Math.cos(dLam);
            const rr = gm.R * (1 + alt);
            if (z3 < 0 && alt === 0) {
                const norm = Math.hypot(x3, y3) || 1;
                return [gm.cx + (x3 / norm) * rr, gm.cy - (y3 / norm) * rr, z3];
            }
            return [gm.cx + x3 * rr, gm.cy - y3 * rr, z3];
        }

        function invGlobe(px, py, gm) {
            const dx = px - gm.cx;
            const dy = gm.cy - py;
            const rho = Math.hypot(dx, dy);
            if (rho > gm.R || gm.R < 10) return null;
            if (rho < 1e-4) return [cam.gLon, cam.gLat];
            const c = Math.asin(Math.min(1, rho / gm.R));
            const sinC = Math.sin(c);
            const cosC = Math.cos(c);
            const sinP0 = Math.sin(gm.phi0);
            const cosP0 = Math.cos(gm.phi0);
            const phi = Math.asin(Math.max(-1, Math.min(1, cosC * sinP0 + (dy * sinC * cosP0) / rho)));
            const lam = gm.lam0 + Math.atan2(dx * sinC, rho * cosP0 * cosC - dy * sinP0 * sinC);
            let lon = lam * DEG;
            while (lon > 180) lon -= 360;
            while (lon < -180) lon += 360;
            return [lon, phi * DEG];
        }

        function slerpLonLat(h1, h2, u) {
            const p1 = h1.lat * RAD, l1 = h1.lon * RAD;
            const p2 = h2.lat * RAD, l2 = h2.lon * RAD;
            const a = [Math.cos(p1) * Math.cos(l1), Math.cos(p1) * Math.sin(l1), Math.sin(p1)];
            const b = [Math.cos(p2) * Math.cos(l2), Math.cos(p2) * Math.sin(l2), Math.sin(p2)];
            const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
            const omega = Math.acos(dot);
            let v;
            if (omega < 1e-4) {
                v = a;
            } else {
                const sinO = Math.sin(omega);
                const s1 = Math.sin((1 - u) * omega) / sinO;
                const s2 = Math.sin(u * omega) / sinO;
                v = [s1 * a[0] + s2 * b[0], s1 * a[1] + s2 * b[1], s1 * a[2] + s2 * b[2]];
            }
            return [Math.atan2(v[1], v[0]) * DEG, Math.asin(Math.max(-1, Math.min(1, v[2]))) * DEG];
        }

        function pointInRing(lon, lat, ring) {
            let inside = false;
            for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
                const xi = ring[i][0], yi = ring[i][1];
                const xj = ring[j][0], yj = ring[j][1];
                if (Math.abs(xi - xj) > 120) continue;
                const hit = ((yi > lat) !== (yj > lat)) &&
                    (lon < ((xj - xi) * (lat - yi)) / ((yj - yi) || 1e-9) + xi);
                if (hit) inside = !inside;
            }
            return inside;
        }

        function findCountryAt(lon, lat) {
            for (let i = 0; i < countries.length; i++) {
                const c = countries[i];
                const [minX, minY, maxX, maxY] = c.bbox;
                if (lon < minX || lon > maxX || lat < minY || lat > maxY) continue;
                for (let p = 0; p < c.polys.length; p++) {
                    if (pointInRing(lon, lat, c.polys[p])) return c;
                }
            }
            return null;
        }

        function syncInspector() {
            const h = HUBS[activeHub];
            if (!h) return;
            const tIdx = TOUR_ORDER.indexOf(activeHub);
            if (inspIndexEl && tIdx !== -1) inspIndexEl.textContent = `0${tIdx + 1}`;
            if (inspRegion) inspRegion.textContent = h.tag;
            if (inspCoords) inspCoords.textContent = h.coords;
            if (inspTitle) inspTitle.textContent = h.title;
            if (inspDesc) inspDesc.textContent = h.desc;
            if (inspFirms) {
                inspFirms.innerHTML = h.firms.map(f => {
                    const hi = highlightFirm && f.name.toLowerCase().includes(highlightFirm.toLowerCase());
                    const cls = `ledger-row${hi ? ' is-focused' : ''}`;
                    const actionHtml = f.url
                        ? `<span class="ledger-action">${f.external ? 'Live ↗' : 'Case Study →'}</span>`
                        : `<span class="ledger-action is-passive">Delivered</span>`;
                    const inner = `<div class="ledger-info"><span class="ledger-name">${f.name}</span><span class="ledger-scope">${f.scope}</span></div>${actionHtml}`;
                    if (f.url) {
                        const tgt = f.external ? ' target="_blank" rel="noopener noreferrer"' : '';
                        return `<a class="${cls}" href="${f.url}"${tgt}>${inner}</a>`;
                    }
                    return `<div class="${cls}">${inner}</div>`;
                }).join('');
            }
        }

        function syncDOMStates() {
            filterBtns.forEach(f => f.classList.toggle('is-active', f.dataset.region === activeRegion));
            timelineStops.forEach(b => b.classList.toggle('is-active', b.dataset.hub === activeHub));
            projBtns.forEach(p => p.classList.toggle('is-active', p.dataset.proj === viewMode));
            brandPills.forEach(p => {
                const matchReg = activeRegion === 'all' || p.dataset.region === activeRegion;
                p.classList.toggle('is-dimmed', !matchReg);
                p.classList.toggle('is-highlighted', p.dataset.hub === activeHub && activeRegion === 'all');
            });
            syncInspector();
        }

        const TOUR_ORDER = ['pakistan', 'europe', 'usa-east', 'usa-west', 'venezuela', 'australia'];
        let currentTourIdx = 0;
        let mapJumpLockUntil = 0;

        function shortestDeltaDeg(fromDeg, toDeg) {
            let d = (toDeg - fromDeg) % 360;
            if (d > 180) d -= 360;
            if (d < -180) d += 360;
            return d;
        }

        function updateReadoutHint() {
            if (!readoutEl) return;
            readoutEl.textContent = viewMode === 'globe'
                ? 'Scroll or drag to orbit 3D Earth · Hover any country'
                : 'Drag to explore · Scroll to zoom · Hover any country';
        }

        function focusCameraOnHub(key) {
            const h = HUBS[key];
            if (!h) return;
            autoSpin = false;
            if (viewMode === 'atlas' && h.camAtlas) {
                targetCam.zoom = h.camAtlas.zoom;
                targetCam.tx = h.camAtlas.tx;
                targetCam.ty = h.camAtlas.ty;
            } else if (viewMode === 'globe' && h.camGlobe) {
                targetCam.gLon = targetCam.gLon + shortestDeltaDeg(targetCam.gLon, h.camGlobe.lon);
                targetCam.gLat = h.camGlobe.lat;
            }
        }

        function setHub(key, firmName = '', moveCamera = false) {
            if (!HUBS[key]) return;
            activeHub = key;
            highlightFirm = firmName;
            const tIdx = TOUR_ORDER.indexOf(key);
            if (tIdx !== -1) {
                currentTourIdx = tIdx;
                if (stepBadge) stepBadge.textContent = `0${tIdx + 1} / 0${TOUR_ORDER.length}`;
            }
            if (moveCamera) focusCameraOnHub(key);
            syncDOMStates();
            if (reduceMotion) drawFrame(0);
        }

        function jumpToMapHub(key, firmName = '') {
            const idx = TOUR_ORDER.indexOf(key);
            activeRegion = 'all';
            if (trackEl && idx !== -1) {
                mapJumpLockUntil = performance.now() + 850;
                const stickyOff = window.innerWidth <= 768 ? 64 : 74;
                const topY = window.scrollY + trackEl.getBoundingClientRect().top;
                const pinH = pinEl ? pinEl.offsetHeight : window.innerHeight;
                const scrollable = Math.max(1, trackEl.offsetHeight - pinH);
                const targetY = Math.max(0, topY - stickyOff + ((idx + 0.5) / TOUR_ORDER.length) * scrollable);
                window.scrollTo({ top: targetY, behavior: 'smooth' });
            }
            setHub(key, firmName, true);
        }

        function onMapScroll() {
            if (!trackEl) return;
            const stickyOff = window.innerWidth <= 768 ? 64 : 74;
            const rect = trackEl.getBoundingClientRect();
            const pinH = pinEl ? pinEl.offsetHeight : window.innerHeight;
            const scrollable = Math.max(1, trackEl.offsetHeight - pinH);
            const traveled = Math.max(0, Math.min(scrollable, stickyOff - rect.top));
            const frac = scrollable > 0 ? traveled / scrollable : 0;
            if (progressFill) progressFill.style.width = `${(frac * 100).toFixed(1)}%`;
            if (performance.now() < mapJumpLockUntil || isDragging || activeRegion !== 'all') return;

            const idx = Math.min(TOUR_ORDER.length - 1, Math.floor(frac * TOUR_ORDER.length));
            const key = TOUR_ORDER[idx];
            if (idx !== currentTourIdx || key !== activeHub) {
                setHub(key, '', true);
            }
            // Smooth continuous orbit glide between stops when in 3D Globe
            if (viewMode === 'globe' && frac > 0.01 && frac < 0.99) {
                const fSeg = frac * (TOUR_ORDER.length - 1);
                const i0 = Math.min(TOUR_ORDER.length - 2, Math.floor(fSeg));
                const u = fSeg - i0;
                const c0 = HUBS[TOUR_ORDER[i0]].camGlobe;
                const c1 = HUBS[TOUR_ORDER[i0 + 1]].camGlobe;
                const desiredLon = c0.lon + shortestDeltaDeg(c0.lon, c1.lon) * u;
                targetCam.gLon = targetCam.gLon + shortestDeltaDeg(targetCam.gLon, desiredLon);
                targetCam.gLat = c0.lat + (c1.lat - c0.lat) * u;
                autoSpin = false;
            }
        }

        function resetCamera() {
            autoSpin = true;
            targetCam = { zoom: 1.0, tx: 0, ty: 0, gLon: -14, gLat: 24 };
            if (reduceMotion) {
                Object.assign(cam, targetCam);
                drawFrame(0);
            }
        }

        projBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                viewMode = btn.dataset.proj || 'atlas';
                if (viewMode === 'globe' && activeHub && HUBS[activeHub]) {
                    focusCameraOnHub(activeHub);
                } else if (viewMode === 'atlas') {
                    targetCam.zoom = 1.0;
                    targetCam.tx = 0;
                    targetCam.ty = 0;
                }
                syncDOMStates();
                updateReadoutHint();
                if (reduceMotion) {
                    Object.assign(cam, targetCam);
                    drawFrame(0);
                }
            });
        });

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                activeRegion = btn.dataset.region || 'all';
                highlightFirm = '';
                if (activeRegion === 'all') {
                    resetCamera();
                } else {
                    const pick = Object.keys(HUBS).find(k => HUBS[k].region === activeRegion && k !== 'pakistan');
                    if (pick) setHub(pick, '', true);
                }
                syncDOMStates();
                updateReadoutHint();
            });
        });

        timelineStops.forEach(btn => {
            btn.addEventListener('click', () => jumpToMapHub(btn.dataset.hub));
        });

        brandPills.forEach(pill => {
            const fname = pill.querySelector('.c-name')?.textContent || '';
            pill.addEventListener('mouseenter', () => {
                if (window.innerWidth > 900) setHub(pill.dataset.hub, fname, true);
            });
            pill.addEventListener('click', (e) => {
                if (pill.tagName === 'BUTTON') {
                    e.preventDefault();
                    jumpToMapHub(pill.dataset.hub, fname);
                }
            });
        });

        ribbonItems.forEach(item => {
            item.addEventListener('mouseenter', () => {
                const fname = item.querySelector('.c-brand-name')?.textContent || '';
                if (window.innerWidth > 900 && item.dataset.hub) setHub(item.dataset.hub, fname, false);
            });
        });

        if (zoomInBtn) zoomInBtn.addEventListener('click', () => { targetCam.zoom = Math.min(3.4, targetCam.zoom * 1.32); });
        if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => {
            targetCam.zoom = Math.max(1.0, targetCam.zoom / 1.32);
            if (targetCam.zoom <= 1.05) { targetCam.tx = 0; targetCam.ty = 0; }
        });
        if (resetCamBtn) resetCamBtn.addEventListener('click', resetCamera);

        // Pointer drag (pan/rotate), wheel zoom & country/city picking
        canvas.addEventListener('pointerdown', (e) => {
            isDragging = true;
            dragMoved = false;
            autoSpin = false;
            lastPtr = { x: e.clientX, y: e.clientY };
            canvas.setPointerCapture(e.pointerId);
        });

        canvas.addEventListener('pointermove', (e) => {
            const r = canvas.getBoundingClientRect();
            const mx = e.clientX - r.left;
            const my = e.clientY - r.top;

            if (isDragging) {
                const dx = e.clientX - lastPtr.x;
                const dy = e.clientY - lastPtr.y;
                if (Math.hypot(dx, dy) > 2) dragMoved = true;
                lastPtr = { x: e.clientX, y: e.clientY };
                if (viewMode === 'globe') {
                    targetCam.gLon -= dx * (0.36 / Math.max(0.9, cam.zoom));
                    targetCam.gLat = Math.max(-72, Math.min(72, targetCam.gLat + dy * (0.34 / Math.max(0.9, cam.zoom))));
                } else {
                    const maxSpan = Math.max(0, (cam.zoom - 1) * 0.45);
                    targetCam.tx = Math.max(-maxSpan - 0.12, Math.min(maxSpan + 0.12, targetCam.tx - dx / (cw * cam.zoom)));
                    targetCam.ty = Math.max(-maxSpan - 0.12, Math.min(maxSpan + 0.12, targetCam.ty - dy / (ch * cam.zoom)));
                }
                return;
            }

            // Check hovered city beacon first
            hoverHubKey = '';
            for (let i = 0; i < renderedPins.length; i++) {
                const pin = renderedPins[i];
                if (Math.hypot(mx - pin.x, my - pin.y) <= 18) {
                    hoverHubKey = pin.key;
                    break;
                }
            }

            // Inverse map lookup to highlight sovereign country borders
            let lonLat = null;
            if (viewMode === 'atlas') {
                const m = atlasMetrics();
                lonLat = invEqualEarth((mx - m.cx) / m.s, (m.cy - my) / m.s);
            } else {
                lonLat = invGlobe(mx, my, globeMetrics());
            }

            if (lonLat) {
                hoverCountry = findCountryAt(lonLat[0], lonLat[1]);
                const ns = lonLat[1] >= 0 ? `${lonLat[1].toFixed(1)}°N` : `${Math.abs(lonLat[1]).toFixed(1)}°S`;
                const ew = lonLat[0] >= 0 ? `${lonLat[0].toFixed(1)}°E` : `${Math.abs(lonLat[0]).toFixed(1)}°W`;
                if (hoverCountry) {
                    const ci = CLIENT_COUNTRY_INFO[hoverCountry.id];
                    readoutEl.textContent = ci
                        ? `${hoverCountry.name} · ${ns}, ${ew} · ${ci.badge}`
                        : `${hoverCountry.name} · ${ns}, ${ew}`;
                    canvas.style.cursor = (hoverHubKey || ci) ? 'pointer' : 'grab';
                } else {
                    readoutEl.textContent = `Ocean · ${ns}, ${ew}`;
                    canvas.style.cursor = hoverHubKey ? 'pointer' : 'grab';
                }
            } else {
                hoverCountry = null;
                readoutEl.textContent = viewMode === 'globe' ? 'Drag to spin Earth 360° · Scroll to zoom' : 'Drag to explore · Scroll to zoom · Hover any country';
                canvas.style.cursor = hoverHubKey ? 'pointer' : 'grab';
            }
        });

        canvas.addEventListener('pointerup', (e) => {
            const wasClick = isDragging && !dragMoved;
            isDragging = false;
            if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
            if (!wasClick) return;
            if (hoverHubKey) {
                activeRegion = 'all';
                setHub(hoverHubKey, '', true);
                return;
            }
            if (hoverCountry && CLIENT_COUNTRY_INFO[hoverCountry.id]) {
                activeRegion = 'all';
                setHub(CLIENT_COUNTRY_INFO[hoverCountry.id].hub, '', true);
            }
        });

        canvas.addEventListener('pointerleave', () => {
            isDragging = false;
            hoverCountry = null;
            hoverHubKey = '';
        });

        canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
            targetCam.zoom = Math.max(1.0, Math.min(3.4, targetCam.zoom * factor));
            if (targetCam.zoom <= 1.04) { targetCam.tx = 0; targetCam.ty = 0; }
        }, { passive: false });

        function resizeMap() {
            const r = canvas.getBoundingClientRect();
            dpr = Math.min(2, window.devicePixelRatio || 1);
            cw = Math.max(280, Math.round(r.width));
            ch = Math.max(200, Math.round(r.height));
            canvas.width = Math.round(cw * dpr);
            canvas.height = Math.round(ch * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (reduceMotion) drawFrame(0);
        }

        if ('IntersectionObserver' in window) {
            new IntersectionObserver((entries) => {
                inView = entries[0].isIntersecting;
            }, { threshold: 0.04 }).observe(hud);
        }

        function traceEqualEarthBoundary(m) {
            ctx.beginPath();
            for (let lat = -88; lat <= 88; lat += 4) {
                const [px, py] = projAtlas(-180, lat, m);
                if (lat === -88) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            for (let lat = 88; lat >= -88; lat -= 4) {
                const [px, py] = projAtlas(180, lat, m);
                ctx.lineTo(px, py);
            }
            ctx.closePath();
        }

        const SPACE_STARS = Array.from({ length: 42 }, (_, idx) => {
            const s1 = Math.sin(idx * 12.9898) * 43758.5453;
            const s2 = Math.sin(idx * 78.233) * 19341.1234;
            return [s1 - Math.floor(s1), s2 - Math.floor(s2), 0.14 + (idx % 4) * 0.08];
        });

        function drawOrbitalRing(t, gm, pass, radiusScale, tiltDeg, rotDeg, speed, col) {
            const r = gm.R * radiusScale;
            const tilt = tiltDeg * RAD;
            const rot = rotDeg * RAD;
            const steps = 64;
            let pen = false;
            ctx.beginPath();
            for (let i = 0; i <= steps; i++) {
                const a = (i / steps) * Math.PI * 2;
                const x0 = Math.cos(a) * r;
                const y0 = Math.sin(a) * Math.sin(tilt) * r;
                const z0 = Math.sin(a) * Math.cos(tilt);
                const x = x0 * Math.cos(rot) - y0 * Math.sin(rot);
                const y = x0 * Math.sin(rot) + y0 * Math.cos(rot);
                const isFront = z0 >= 0;
                if (isFront !== (pass === 'front')) { pen = false; continue; }
                if (!pen) { ctx.moveTo(gm.cx + x, gm.cy + y); pen = true; }
                else ctx.lineTo(gm.cx + x, gm.cy + y);
            }
            ctx.strokeStyle = col;
            ctx.lineWidth = pass === 'front' ? 0.9 : 0.65;
            ctx.stroke();

            // Orbiting telemetry node diamond
            const sa = t * speed;
            const sx0 = Math.cos(sa) * r;
            const sy0 = Math.sin(sa) * Math.sin(tilt) * r;
            const sz0 = Math.sin(sa) * Math.cos(tilt);
            if ((sz0 >= 0) === (pass === 'front')) {
                const sx = sx0 * Math.cos(rot) - sy0 * Math.sin(rot);
                const sy = sx0 * Math.sin(rot) + sy0 * Math.cos(rot);
                ctx.beginPath();
                ctx.arc(gm.cx + sx, gm.cy + sy, pass === 'front' ? 2.4 : 1.7, 0, Math.PI * 2);
                ctx.fillStyle = pass === 'front' ? '#ffba49' : 'rgba(255, 255, 255, 0.35)';
                ctx.fill();
            }
        }

        function drawFrame(now) {
            if (inView && cw > 0 && ch > 0) {
                const t = reduceMotion ? 0.35 : now * 0.001;

                // Smooth camera damping + slow idle 3D globe drift
                if (viewMode === 'globe' && autoSpin && !isDragging && !reduceMotion) {
                    targetCam.gLon += 0.09;
                }
                cam.zoom += (targetCam.zoom - cam.zoom) * 0.12;
                cam.tx += (targetCam.tx - cam.tx) * 0.12;
                cam.ty += (targetCam.ty - cam.ty) * 0.12;
                cam.gLon += (targetCam.gLon - cam.gLon) * 0.1;
                cam.gLat += (targetCam.gLat - cam.gLat) * 0.1;

                ctx.clearRect(0, 0, cw, ch);
                const gm = viewMode === 'globe' ? globeMetrics() : null;
                const am = viewMode === 'atlas' ? atlasMetrics() : null;

                if (viewMode === 'globe') {
                    // Ambient deep-space star pinpoints
                    SPACE_STARS.forEach(([sx, sy, sa], idx) => {
                        const px = sx * cw;
                        const py = sy * ch;
                        if (Math.hypot(px - gm.cx, py - gm.cy) < gm.R * 1.04) return;
                        const tw = sa * (0.65 + 0.35 * Math.sin(t * 1.8 + idx));
                        ctx.fillStyle = `rgba(255, 255, 255, ${tw.toFixed(2)})`;
                        ctx.fillRect(px, py, 1.3, 1.3);
                    });
                    // Back-pass tilted 3D orbital rings behind Earth
                    drawOrbitalRing(t, gm, 'back', 1.15, 22, -18, 0.42, 'rgba(255, 186, 73, 0.16)');
                    drawOrbitalRing(t, gm, 'back', 1.24, 15, 19, -0.31, 'rgba(56, 189, 248, 0.12)');
                }

                // 1. Ocean Sphere / Equal Earth Cartographic Frame + Graticules
                ctx.save();
                if (viewMode === 'globe') {
                    // Volumetric atmospheric corona around Earth
                    const atmoG = ctx.createRadialGradient(gm.cx, gm.cy, gm.R * 0.82, gm.cx, gm.cy, gm.R * 1.22);
                    atmoG.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
                    atmoG.addColorStop(0.52, 'rgba(255, 186, 73, 0.08)');
                    atmoG.addColorStop(1, 'rgba(0, 0, 0, 0)');
                    ctx.fillStyle = atmoG;
                    ctx.beginPath();
                    ctx.arc(gm.cx, gm.cy, gm.R * 1.22, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.beginPath();
                    ctx.arc(gm.cx, gm.cy, gm.R, 0, Math.PI * 2);
                    const ocG = ctx.createRadialGradient(gm.cx - gm.R * 0.36, gm.cy - gm.R * 0.32, gm.R * 0.08, gm.cx + gm.R * 0.12, gm.cy + gm.R * 0.12, gm.R * 1.08);
                    ocG.addColorStop(0, '#142647');
                    ocG.addColorStop(0.52, '#091224');
                    ocG.addColorStop(1, '#02040a');
                    ctx.fillStyle = ocG;
                    ctx.fill();
                    ctx.strokeStyle = 'rgba(125, 211, 252, 0.28)';
                    ctx.lineWidth = 1.3;
                    ctx.stroke();
                    ctx.clip();
                } else {
                    traceEqualEarthBoundary(am);
                    const eaG = ctx.createRadialGradient(am.cx, am.cy - am.s * 0.3, am.s * 0.2, am.cx, am.cy, am.s * 3.1);
                    eaG.addColorStop(0, '#0d192e');
                    eaG.addColorStop(0.65, '#060c18');
                    eaG.addColorStop(1, '#03050a');
                    ctx.fillStyle = eaG;
                    ctx.fill();
                    ctx.strokeStyle = 'rgba(255, 186, 73, 0.26)';
                    ctx.lineWidth = 1.2;
                    ctx.stroke();
                    ctx.clip();
                }

                // Geographic meridians & parallels
                ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
                ctx.lineWidth = 0.7;
                for (let lon = -150; lon <= 150; lon += 30) {
                    ctx.beginPath();
                    let pen = false;
                    for (let lat = -84; lat <= 84; lat += 6) {
                        const pt = viewMode === 'atlas' ? projAtlas(lon, lat, am) : projGlobe(lon, lat, gm);
                        if (viewMode === 'globe' && pt[2] < -0.02) { pen = false; continue; }
                        if (!pen) { ctx.moveTo(pt[0], pt[1]); pen = true; }
                        else ctx.lineTo(pt[0], pt[1]);
                    }
                    ctx.stroke();
                }
                for (let lat = -60; lat <= 60; lat += 30) {
                    ctx.beginPath();
                    let pen = false;
                    for (let lon = -180; lon <= 180; lon += 6) {
                        const pt = viewMode === 'atlas' ? projAtlas(lon, lat, am) : projGlobe(lon, lat, gm);
                        if (viewMode === 'globe' && pt[2] < -0.02) { pen = false; continue; }
                        if (!pen) { ctx.moveTo(pt[0], pt[1]); pen = true; }
                        else ctx.lineTo(pt[0], pt[1]);
                    }
                    ctx.stroke();
                }

                // 2. Render all 176 Real Sovereign Country Polygons + Borders
                for (let cIdx = 0; cIdx < countries.length; cIdx++) {
                    const country = countries[cIdx];
                    const ci = CLIENT_COUNTRY_INFO[country.id];
                    const isHov = hoverCountry && hoverCountry.id === country.id;
                    const hubObj = ci ? HUBS[ci.hub] : null;
                    const regDim = ci && activeRegion !== 'all' && hubObj && hubObj.region !== activeRegion;
                    const isFocusCountry = ci && (ci.hub === activeHub || (activeHub === 'usa-west' && country.id === '840'));

                    ctx.beginPath();
                    let visiblePts = 0;
                    for (let p = 0; p < country.polys.length; p++) {
                        const ring = country.polys[p];
                        if (viewMode === 'globe') {
                            let front = false;
                            for (let k = 0; k < ring.length; k += Math.max(1, Math.floor(ring.length / 8))) {
                                if (projGlobe(ring[k][0], ring[k][1], gm)[2] > -0.15) { front = true; break; }
                            }
                            if (!front) continue;
                        }
                        for (let k = 0; k < ring.length; k++) {
                            const pt = viewMode === 'atlas' ? projAtlas(ring[k][0], ring[k][1], am) : projGlobe(ring[k][0], ring[k][1], gm);
                            if (k === 0) ctx.moveTo(pt[0], pt[1]);
                            else ctx.lineTo(pt[0], pt[1]);
                            visiblePts++;
                        }
                        ctx.closePath();
                    }
                    if (!visiblePts) continue;

                    if (ci && !regDim) {
                        ctx.fillStyle = isFocusCountry ? ci.fill.replace(/0\.\d+\)/, '0.38)') : ci.fill;
                        ctx.fill();
                        ctx.strokeStyle = isFocusCountry ? '#ffffff' : ci.stroke;
                        ctx.lineWidth = isFocusCountry ? 1.35 : 0.95;
                        ctx.stroke();
                    } else if (isHov) {
                        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
                        ctx.fill();
                        ctx.strokeStyle = 'rgba(255, 186, 73, 0.72)';
                        ctx.lineWidth = 1.1;
                        ctx.stroke();
                    } else {
                        ctx.fillStyle = '#121a2a';
                        ctx.fill();
                        ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
                        ctx.lineWidth = 0.65;
                        ctx.stroke();
                    }
                }
                ctx.restore();

                // 3. Elevated Great-Circle Flight Arcs & Plasma Data Pulses
                ROUTES.forEach(([fromK, toK], rIdx) => {
                    const h1 = HUBS[fromK];
                    const h2 = HUBS[toK];
                    const isFocused = activeHub === toK || activeHub === fromK || activeRegion === h2.region;
                    const isDim = activeRegion !== 'all' && h2.region !== activeRegion;
                    if (isDim) return;

                    const steps = 42;
                    const arcPts = [];
                    for (let s = 0; s <= steps; s++) {
                        const u = s / steps;
                        const [lon, lat] = slerpLonLat(h1, h2, u);
                        const arcLift = Math.sin(u * Math.PI);
                        if (viewMode === 'atlas') {
                            const [px, py] = projAtlas(lon, lat, am);
                            const [ax, ay] = projAtlas(h1.lon, h1.lat, am);
                            const [bx, by] = projAtlas(h2.lon, h2.lat, am);
                            const span = Math.hypot(bx - ax, by - ay);
                            arcPts.push([px, py - arcLift * Math.min(ch * 0.22, span * 0.2), 1]);
                        } else {
                            arcPts.push(projGlobe(lon, lat, gm, arcLift * 0.14));
                        }
                    }

                    ctx.beginPath();
                    let pen = false;
                    for (let i = 0; i < arcPts.length; i++) {
                        const pt = arcPts[i];
                        if (viewMode === 'globe' && pt[2] < -0.02) { pen = false; continue; }
                        if (!pen) { ctx.moveTo(pt[0], pt[1]); pen = true; }
                        else ctx.lineTo(pt[0], pt[1]);
                    }
                    ctx.strokeStyle = isFocused ? h2.color : 'rgba(255, 186, 73, 0.34)';
                    ctx.lineWidth = isFocused ? 2.0 : 1.05;
                    if (!isFocused) ctx.setLineDash([4, 4]);
                    ctx.stroke();
                    ctx.setLineDash([]);

                    // Flying luminous pulse dot along arc
                    const pulseU = (t * (isFocused ? 0.42 : 0.25) + rIdx * 0.19) % 1;
                    const idx = Math.min(arcPts.length - 1, Math.floor(pulseU * steps));
                    const p = arcPts[idx];
                    if (viewMode === 'atlas' || p[2] >= 0) {
                        ctx.beginPath();
                        ctx.arc(p[0], p[1], isFocused ? 3.5 : 2.3, 0, Math.PI * 2);
                        ctx.fillStyle = '#ffffff';
                        ctx.shadowColor = h2.color;
                        ctx.shadowBlur = 10;
                        ctx.fill();
                        ctx.shadowBlur = 0;
                    }
                });

                // 4. City Coordinate Markers + Clean Minimal Callouts
                renderedPins = [];
                Object.entries(HUBS).forEach(([key, hub]) => {
                    const isDim = activeRegion !== 'all' && hub.region !== activeRegion;
                    if (isDim) return;
                    const pt = viewMode === 'atlas' ? projAtlas(hub.lon, hub.lat, am) : projGlobe(hub.lon, hub.lat, gm, 0.01);
                    if (viewMode === 'globe' && pt[2] < 0.02) return;
                    const [px, py] = pt;
                    if (px < 10 || px > cw - 10 || py < 10 || py > ch - 10) return;

                    renderedPins.push({ key, x: px, y: py });
                    const isAct = key === activeHub || key === hoverHubKey;
                    const pulseR = ((t * 1.4) % 1) * (isAct ? 20 : 14) + 5;
                    const pulseA = 1 - ((t * 1.4) % 1);

                    // Sonar ring
                    ctx.beginPath();
                    ctx.arc(px, py, pulseR, 0, Math.PI * 2);
                    ctx.strokeStyle = hub.color;
                    ctx.globalAlpha = pulseA * (isAct ? 0.72 : 0.38);
                    ctx.lineWidth = isAct ? 1.6 : 1.1;
                    ctx.stroke();
                    ctx.globalAlpha = 1;

                    // Crisp marker core
                    ctx.beginPath();
                    ctx.arc(px, py, isAct ? 5.2 : 3.6, 0, Math.PI * 2);
                    ctx.fillStyle = hub.color;
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 1.5;
                    ctx.fill();
                    ctx.stroke();

                    // Editorial Cartographic Hairline Callout (zero bulky black boxes)
                    if (cw >= 430 || isAct || hub.isHQ) {
                        const toLeft = key === 'usa-west' || key === 'australia';
                        const up = key === 'europe' || key === 'usa-east';
                        const lx = px + (toLeft ? -11 : 11);
                        const ly = py + (up ? -11 : 11);
                        ctx.beginPath();
                        ctx.moveTo(px, py);
                        ctx.lineTo(lx, ly);
                        ctx.lineTo(lx + (toLeft ? -10 : 10), ly);
                        ctx.strokeStyle = isAct ? hub.color : 'rgba(255, 255, 255, 0.36)';
                        ctx.lineWidth = isAct ? 1.15 : 0.8;
                        ctx.stroke();

                        ctx.font = `${isAct ? '700' : '600'} ${isAct ? '11.5px' : '10.5px'} "Space Grotesk", "Outfit", sans-serif`;
                        ctx.textAlign = toLeft ? 'right' : 'left';
                        ctx.textBaseline = 'middle';
                        const tx = lx + (toLeft ? -14 : 14);
                        ctx.lineJoin = 'round';
                        ctx.lineWidth = 3;
                        ctx.strokeStyle = 'rgba(4, 6, 12, 0.88)';
                        ctx.strokeText(hub.code, tx, ly);
                        ctx.fillStyle = isAct ? '#ffffff' : 'rgba(226, 232, 240, 0.82)';
                        ctx.fillText(hub.code, tx, ly);
                        ctx.textAlign = 'left';
                    }
                });

                if (viewMode === 'globe') {
                    // Front-pass tilted 3D orbital rings passing in front of Earth
                    drawOrbitalRing(t, gm, 'front', 1.15, 22, -18, 0.42, 'rgba(255, 186, 73, 0.28)');
                    drawOrbitalRing(t, gm, 'front', 1.24, 15, 19, -0.31, 'rgba(56, 189, 248, 0.2)');
                }
            }
            if (!reduceMotion) requestAnimationFrame(drawFrame);
        }

        let mapScrollTick = false;
        window.addEventListener('scroll', () => {
            if (!mapScrollTick) {
                requestAnimationFrame(() => {
                    onMapScroll();
                    mapScrollTick = false;
                });
                mapScrollTick = true;
            }
        }, { passive: true });
        window.addEventListener('resize', () => {
            resizeMap();
            onMapScroll();
        });
        resizeMap();
        setHub(TOUR_ORDER[0], '', true);
        onMapScroll();
        requestAnimationFrame(drawFrame);
    })();

    // ─── Image Lightbox ───────────────────────────────
    const lightboxOverlay = document.getElementById('lightbox-overlay');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = lightboxOverlay.querySelector('.lightbox-close');

    document.querySelectorAll('.lightbox-trigger').forEach(el => {
        el.style.cursor = 'zoom-in';
        el.addEventListener('click', (e) => {
            const imgEl = el.tagName === 'IMG' ? el : el.querySelector('img');
            if (!imgEl) return;
            lightboxImg.src = imgEl.src;
            lightboxImg.alt = imgEl.alt;
            const caption = imgEl.getAttribute('data-caption') || imgEl.alt || '';
            if (lightboxCaption) {
                lightboxCaption.textContent = caption;
                lightboxCaption.style.display = caption ? 'block' : 'none';
            }
            lightboxOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    function closeLightbox() {
        lightboxOverlay.classList.remove('active');
        document.body.style.overflow = '';
        lightboxImg.src = '';
        if (lightboxCaption) lightboxCaption.textContent = '';
    }

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    lightboxOverlay.addEventListener('click', (e) => {
        if (e.target === lightboxOverlay || e.target === lightboxImg) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightboxOverlay.classList.contains('active')) closeLightbox();
    });

    // ─── Coursework & Transcript Modal ─────────────
    const courseworkModal = document.getElementById('coursework-modal');
    const openCourseworkBtn = document.getElementById('open-coursework-modal');
    const closeCourseworkBtn = document.getElementById('close-coursework-modal');

    function closeCoursework() {
        if (!courseworkModal) return;
        courseworkModal.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (openCourseworkBtn && courseworkModal) {
        openCourseworkBtn.addEventListener('click', (e) => {
            e.preventDefault();
            courseworkModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }
    if (closeCourseworkBtn) closeCourseworkBtn.addEventListener('click', closeCoursework);
    if (courseworkModal) {
        courseworkModal.addEventListener('click', (e) => {
            if (e.target === courseworkModal) closeCoursework();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && courseworkModal && courseworkModal.classList.contains('active')) {
            closeCoursework();
        }
    });

    // ─── Case Studies / Projects: Category Filtering & Direct Hub Navigation ──────
    const projectCards = document.querySelectorAll('.case-study-feature-card');
    const filterButtons = document.querySelectorAll('.project-filter-btn');
    const toggleProjectsBtn = document.getElementById('toggleProjectsBtn');
    const toggleProjectsBtnText = document.getElementById('toggleProjectsBtnText');
    const toggleProjectsBtnIcon = document.getElementById('toggleProjectsBtnIcon');
    const projectsCountIndicator = document.getElementById('projectsCountIndicator');

    if (projectCards.length) {
        let currentFilter = 'all';
        const INITIAL_LIMIT = 4; // Clean 2x2 symmetrical grid (2 columns x 2 rows)
        const totalAllCount = projectCards.length;

        function updateProjectsView() {
            const matchingCards = [];
            projectCards.forEach(card => {
                const cat = card.getAttribute('data-category');
                if (currentFilter === 'all' || cat === currentFilter) {
                    matchingCards.push(card);
                } else {
                    card.classList.add('project-card-hidden');
                    card.style.display = 'none';
                }
            });

            const totalMatching = matchingCards.length;

            if (currentFilter === 'all') {
                // Show top 4 flagship cards in balanced 2x2 grid
                matchingCards.forEach((card, index) => {
                    if (index < INITIAL_LIMIT) {
                        card.classList.remove('project-card-hidden');
                        card.style.display = '';
                        card.classList.add('visible');
                        card.style.opacity = '1';
                    } else {
                        card.classList.add('project-card-hidden');
                        card.style.display = 'none';
                    }
                });

                if (projectsCountIndicator) {
                    projectsCountIndicator.innerHTML = `Showing <strong>${INITIAL_LIMIT}</strong> of <strong>${totalAllCount}</strong> Featured Projects`;
                }
                if (toggleProjectsBtnText) {
                    toggleProjectsBtnText.textContent = `View All ${totalAllCount} Case Studies & Projects`;
                }
            } else {
                // When a category filter is selected, show matching cards
                matchingCards.forEach((card) => {
                    card.classList.remove('project-card-hidden');
                    card.style.display = '';
                    card.classList.add('visible');
                    card.style.opacity = '1';
                });

                if (projectsCountIndicator) {
                    projectsCountIndicator.innerHTML = `Showing <strong>${totalMatching}</strong> Projects in Category (${totalAllCount} Total)`;
                }
                if (toggleProjectsBtnText) {
                    toggleProjectsBtnText.textContent = `Explore All ${totalAllCount} Case Studies in Hub`;
                }
            }

            if (toggleProjectsBtn) {
                toggleProjectsBtn.style.display = 'inline-flex';
            }
        }

        // Initialize view
        updateProjectsView();

        // Filter button click handler
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const filter = btn.getAttribute('data-filter');
                if (filter === currentFilter) return;

                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                currentFilter = filter;
                updateProjectsView();
            });
        });

        // Allow whole card click navigation to its study
        projectCards.forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('a') || e.target.closest('button')) return;
                const link = card.querySelector('h3.case-title a');
                if (link && link.href) {
                    window.location.href = link.href;
                }
            });
        });
    }

    // ─── Back to Top ──────────────────────────────────
    const backToTop = document.getElementById('back-to-top');
    window.addEventListener('scroll', () => {
        backToTop.classList.toggle('visible', window.scrollY > 500);
    }, { passive: true });
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // ─── Smooth Scroll ────────────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', (e) => {
            const target = document.querySelector(a.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
        });
    });

    // ─── Canvas Background ────────────────────────────
    const canvas = document.getElementById('bg-animation');
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];
    const COUNT = 80;
    const MAX_DIST = 140;

    class Particle {
        constructor() { this.reset(true); }
        reset(init = false) {
            this.x = Math.random() * W;
            this.y = init ? Math.random() * H : (Math.random() > 0.5 ? -5 : H + 5);
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.r = Math.random() * 1.5 + 0.5;
            this.alpha = Math.random() * 0.4 + 0.15;
        }
        update() {
            this.x += this.vx; this.y += this.vy;
            if (this.x < -20 || this.x > W + 20 || this.y < -20 || this.y > H + 20) this.reset();
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255,186,73,${this.alpha})`;
            ctx.fill();
        }
    }

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < COUNT; i++) particles.push(new Particle());
    }

    function drawFrame() {
        ctx.clearRect(0, 0, W, H);
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const d = Math.sqrt(dx * dx + dy * dy);
                if (d < MAX_DIST) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(255,186,73,${0.08 * (1 - d / MAX_DIST)})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(drawFrame);
    }

    window.addEventListener('resize', () => { resize(); initParticles(); });
    resize(); initParticles(); drawFrame();

});
