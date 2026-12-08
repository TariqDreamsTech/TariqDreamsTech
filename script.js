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
        document.dispatchEvent(new CustomEvent('portfolioViewModeChange', { detail: { mode } }));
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

    // ─── Scroll Reveal (zero blank-screen delay on jumps) ──────────────────
    const revealEls = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => entry.target.classList.add('visible'), Math.min(i * 40, 160));
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.01, rootMargin: '120px 0px' });
    revealEls.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight + 120) el.classList.add('visible');
        else revealObserver.observe(el);
    });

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
        const prevStepBtn = document.getElementById('mapPrevBtn');
        const nextStepBtn = document.getElementById('mapNextBtn');
        const stepBadge = document.getElementById('mapStepBadge');
        const inspIndexEl = document.getElementById('mapInspIndex');
        const progressFill = document.getElementById('mapProgressFill');
        const camReadout = document.getElementById('mapCameraReadout');
        const spinToggleBtn = document.getElementById('mapSpinToggle');
        const zoomInBtn = document.getElementById('mapZoomIn');
        const zoomOutBtn = document.getElementById('mapZoomOut');
        const resetCamBtn = document.getElementById('mapResetCam');
        const readoutEl = document.getElementById('mapCountryReadout');
        const inspRegion = document.getElementById('mapInspRegion');
        const inspCoords = document.getElementById('mapInspCoords');
        const inspTitle = document.getElementById('mapInspTitle');
        const inspDesc = document.getElementById('mapInspDesc');
        const inspFirms = document.getElementById('mapInspFirms');
        const inspExtra = document.getElementById('mapInspExtra');
        const telClockEl = document.getElementById('mapTelClock');
        const telDistEl = document.getElementById('mapTelDist');
        const telCountEl = document.getElementById('mapTelCount');
        const corridorGrid = document.getElementById('clientCorridorGrid');
        const brandPills = [...document.querySelectorAll('.company-brand-pill[data-hub]')];
        const ribbonItems = [...document.querySelectorAll('.company-brand-item[data-hub]')];

        // Active client sovereign nations keyed by Natural Earth ISO-N3 ID
        const CLIENT_COUNTRY_INFO = {
            '840': { hub: 'usa-east', rgb: '255, 186, 73', badge: 'United States' },
            '862': { hub: 'venezuela', rgb: '255, 107, 107', badge: 'Venezuela' },
            '826': { hub: 'europe', rgb: '56, 189, 248', badge: 'United Kingdom' },
            '528': { hub: 'europe', rgb: '56, 189, 248', badge: 'Netherlands · EU' },
            '586': { hub: 'pakistan', rgb: '52, 211, 153', badge: 'Engineering HQ' },
            '036': { hub: 'australia', rgb: '253, 230, 138', badge: 'Australia' }
        };

        // Continuous westward planetary orbit order across the globe
        const TOUR_ORDER = ['pakistan', 'europe', 'usa-east', 'venezuela', 'usa-west', 'australia'];

        const HUBS = {
            pakistan: {
                lon: 71.5, lat: 31.2, code: 'Pakistan HQ', region: 'emea', color: '#34d399', isHQ: true,
                tz: 'Asia/Karachi', tzAbbr: 'PKT', scopeTag: '3 Core Labs',
                camAtlas: { zoom: 1.8, tx: 0.25, ty: -0.14 },
                camGlobe: { lon: 66, lat: 28 },
                tag: 'ENGINEERING HQ · SOUTH ASIA', coords: '31.2°N · 71.5°E',
                title: 'Pakistan · Engineering Base',
                desc: 'Origin R&D command center building zero-trust secrets vaults, core FinTech engines, and autonomous AI & ROS2 systems.',
                descNt: 'Engineering headquarters leading cybersecurity vaults, global automated finance software, and autonomous robotics research.',
                firms: [
                    { name: 'Ranbval HQ', scope: 'Zero-Trust Secrets SDK & 16-Pillar Super-App', scopeNt: 'Encrypted password vault & multi-pillar software suite', url: 'case-studies/ranbval-social/index.html' },
                    { name: 'Volvexer', scope: 'Global Automated Accounting & Financial SaaS', scopeNt: 'Automated cloud bookkeeping & tax software platform', url: 'https://www.volvexer.com/', external: true },
                    { name: 'AI & Robotics Lab', scope: 'ROS2 Navigation & Byzantine Federated Vision', scopeNt: 'Autonomous robot navigation & resilient AI vision', url: 'case-studies/robust-federated-perception/index.html' }
                ],
                highlights: ['AES-256-GCM Zero-Trust', '54.3k+ Package Installs', '6 Peer-Reviewed Papers']
            },
            europe: {
                lon: 0.4, lat: 51.8, code: 'London · NL', region: 'emea', color: '#38bdf8',
                tz: 'Europe/London', tzAbbr: 'UK', scopeTag: 'FinTech · OSS',
                camAtlas: { zoom: 2.05, tx: 0.06, ty: -0.22 },
                camGlobe: { lon: 6, lat: 47 },
                tag: 'EUROPE & UK · FINTECH & OSS', coords: '51.8°N · 0.4°E',
                title: 'United Kingdom & Europe',
                desc: 'Cross-border cloud financial automation for UK & EU clients alongside open-source cryptographic infrastructure.',
                descNt: 'Smart financial automation tools for UK & European businesses plus open-source security work funded by NLnet.',
                firms: [
                    { name: 'Volvexer UK & EU', scope: 'AI Bookkeeping, Tax & Cloud Accounting Platform', scopeNt: 'Automated VAT, tax & cloud bookkeeping platform', url: 'https://www.volvexer.com/', external: true },
                    { name: 'NLnet Ecosystem', scope: 'Open-Source Cryptographic Security Standards', scopeNt: 'European open-source internet security initiative', url: '#awards' }
                ],
                highlights: ['Multi-Currency Ledger', 'UK & EU Compliance', 'NLnet NGI Supply']
            },
            'usa-east': {
                lon: -74.0, lat: 40.7, code: 'New York', region: 'americas', color: '#ffba49',
                tz: 'America/New_York', tzAbbr: 'NYC', scopeTag: '7 Client Systems',
                camAtlas: { zoom: 1.85, tx: -0.27, ty: -0.17 },
                camGlobe: { lon: -70, lat: 37 },
                tag: 'NORTH AMERICA · ATLANTIC', coords: '40.7°N · 74.0°W',
                title: 'United States · East Coast',
                desc: 'Full-stack enterprise platforms across healthcare logistics, voice underwriting, legal AI, and vector retrieval.',
                descNt: 'Custom enterprise software automating hospital supply chains, voice onboarding calls, legal intake, and smart email triage.',
                firms: [
                    { name: 'Ambica International', scope: 'NetSuite ERP Sync & Healthcare Logistics Fleet', scopeNt: 'Automated hospital supply chain & NetSuite sync', url: 'case-studies/ambica-dovetail/index.html' },
                    { name: 'Transact ULTD', scope: 'Voice AI & Automated Merchant Onboarding', scopeNt: 'AI voice assistant for faster client onboarding', url: 'case-studies/transact-ultd/index.html' },
                    { name: 'Seanz Law Firm', scope: 'Multilingual Legal Intake & Tri-DB Pipeline', scopeNt: 'Bilingual AI legal intake & case routing assistant', url: 'case-studies/seanz-law-firm/index.html' },
                    { name: 'InstaMailAI', scope: 'MongoDB HNSW Vector Search & RAG Email Engine', scopeNt: 'AI email triage & smart response automation', url: 'case-studies/instamail-ai/index.html' }
                ],
                partners: [
                    { name: 'Savvy Programmers', scope: 'Production SaaS & Full-Stack Web Engineering' },
                    { name: 'LLHAM', scope: 'Enterprise AI Document & Workflow Orchestration' },
                    { name: 'NVIT', scope: 'Scalable Cloud Microservice Infrastructure' }
                ]
            },
            venezuela: {
                lon: -66.9, lat: 10.5, code: 'Caracas · VE', region: 'americas', color: '#ff6b6b',
                tz: 'America/Caracas', tzAbbr: 'CCS', scopeTag: '57 AI Pipelines',
                camAtlas: { zoom: 2.0, tx: -0.25, ty: 0.04 },
                camGlobe: { lon: -66, lat: 14 },
                tag: 'LATIN AMERICA · CARIBBEAN', coords: '10.5°N · 66.9°W',
                title: 'Venezuela · Systems Partner',
                desc: 'Self-hosted Linux VPS cloud automation fleet running 57 AI pipelines with multi-CRM syndication.',
                descNt: 'Dedicated cloud server network running 57 automated marketing and CRM content workflows around the clock.',
                firms: [
                    { name: 'hddisenos', scope: '57-Pipeline Coolify Cloud & Multimodal AI Fleet', scopeNt: '57 automated AI pipelines syncing client CRMs & content', url: 'case-studies/hddisenos-automation/index.html' }
                ],
                highlights: ['57 Live AI Workflows', 'Self-Hosted Coolify Cluster', 'Multi-CRM Auto Sync']
            },
            'usa-west': {
                lon: -120.5, lat: 37.3, code: 'San Francisco', region: 'americas', color: '#ff9f43',
                tz: 'America/Los_Angeles', tzAbbr: 'SFO', scopeTag: '5,000+ Tool DAG',
                camAtlas: { zoom: 1.95, tx: -0.36, ty: -0.15 },
                camGlobe: { lon: -115, lat: 35 },
                tag: 'NORTH AMERICA · PACIFIC', coords: '37.3°N · 120.5°W',
                title: 'United States · West Coast',
                desc: 'High-throughput vector search platforms, AWS pharma data lakes, and asynchronous AI microservice stacks.',
                descNt: 'Large-scale AI tool search platforms, automated pharma data analytics on AWS, and fast cloud backend services.',
                firms: [
                    { name: '2456.ai', scope: '5,000+ Tool Semantic Discovery & DAG Platform', scopeNt: 'Semantic search engine indexing 5,000+ AI tools', url: 'case-studies/2456-ai-platform/index.html' },
                    { name: 'QPharma', scope: 'AWS Glue Pharma Data Lake & Automated ETL', scopeNt: 'Automated pharmaceutical analytics pipelines on AWS', url: 'case-studies/qpharma-data-platform/index.html' },
                    { name: 'Artilence', scope: 'AI Microservices & Asynchronous Inference Stack', scopeNt: 'High-speed AI backend architecture for production apps' }
                ],
                highlights: ['AWS Glue + Parquet', 'Sub-50ms Vector Search', 'DAG Agent Routing']
            },
            australia: {
                lon: 149.1, lat: -33.9, code: 'Sydney · AU', region: 'apac', color: '#fde68a',
                tz: 'Australia/Sydney', tzAbbr: 'SYD', scopeTag: 'Cloud FinTech',
                camAtlas: { zoom: 1.9, tx: 0.38, ty: 0.19 },
                camGlobe: { lon: 138, lat: -24 },
                tag: 'ASIA PACIFIC · FINTECH', coords: '33.9°S · 149.1°E',
                title: 'Australia · Cloud Finance',
                desc: 'Automated reconciliation, tax compliance, and live financial reporting powered globally by Volvexer.',
                descNt: 'Live financial dashboards, bank reconciliation, and automated cloud tax workflows serving Australian teams.',
                firms: [
                    { name: 'Volvexer AU', scope: 'AI Bookkeeping & Cloud Tax Operations', scopeNt: 'Automated cloud accounting & BAS reconciliation', url: 'https://www.volvexer.com/', external: true }
                ],
                highlights: ['Automated Reconciliation', 'Live P&L Reporting', 'Global Multi-Tenant Core']
            }
        };

        const ROUTES = [
            ['pakistan', 'europe'],
            ['pakistan', 'usa-east'],
            ['pakistan', 'venezuela'],
            ['pakistan', 'usa-west'],
            ['pakistan', 'australia']
        ];

        // Equal Earth polynomial projection constants (Savric et al., 2018)
        const EE_A1 = 1.340264;
        const EE_A2 = -0.081106;
        const EE_A3 = 0.000893;
        const EE_A4 = 0.003796;
        const EE_M = Math.sqrt(3) / 2;
        const RAD = Math.PI / 180;
        const DEG = 180 / Math.PI;

        let viewMode = 'globe';
        let activeHub = 'pakistan';
        let activeRegion = 'all';
        let highlightFirm = '';
        let hoverCountry = null;
        let hoverHubKey = '';
        let currentTourIdx = 0;
        let mapJumpLockUntil = 0;

        let cam = { zoom: 1.0, tx: 0, ty: 0, gLon: 66, gLat: 28 };
        let targetCam = { zoom: 1.0, tx: 0, ty: 0, gLon: 66, gLat: 28 };
        let spinVel = { lon: 0, lat: 0 };
        let ptrNorm = { x: 0, y: 0 };
        let autoSpin = true;
        let isDragging = false;
        let dragMoved = false;
        let lastPtr = { x: 0, y: 0 };

        let cw = 0;
        let ch = 0;
        let dpr = 1;
        let inView = true;
        let renderedPins = [];
        let lastCamText = '';
        const ctx = canvas.getContext('2d');
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // Precompute country unit normals for fast per-frame 3D solar shading
        function initCountryNormals() {
            countries.forEach(c => {
                const [minX, minY, maxX, maxY] = c.bbox;
                const cLon = (minX + maxX) * 0.5 * RAD;
                const cLat = (minY + maxY) * 0.5 * RAD;
                c.n3 = [Math.cos(cLat) * Math.sin(cLon), Math.sin(cLat), Math.cos(cLat) * Math.cos(cLon)];
            });
        }
        initCountryNormals();

        // Precompute 3D Fibonacci spherical land-relief matrix (~900 dots across real continents)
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

        const LAND_DOTS = (() => {
            const dots = [];
            const N = 3400;
            const golden = Math.PI * (3 - Math.sqrt(5));
            for (let i = 0; i < N; i++) {
                const y = 1 - (i / (N - 1)) * 2;
                const r = Math.sqrt(Math.max(0, 1 - y * y));
                const th = golden * i;
                const sx = Math.cos(th) * r;
                const sz = Math.sin(th) * r;
                const lat = Math.asin(y) * DEG;
                const lon = Math.atan2(sz, sx) * DEG;
                const hit = findCountryAt(lon, lat);
                if (!hit) continue;
                const lam = lon * RAD;
                const phi = lat * RAD;
                // Unit sphere coords where +Z is lon=0, +X is lon=+90, +Y is North Pole
                dots.push({
                    x: Math.cos(phi) * Math.sin(lam),
                    y: Math.sin(phi),
                    z: Math.cos(phi) * Math.cos(lam),
                    cid: hit.id,
                    ci: CLIENT_COUNTRY_INFO[hit.id] || null
                });
            }
            return dots;
        })();

        function equalEarthXY(lonDeg, latDeg) {
            const lam = lonDeg * RAD;
            const phi = latDeg * RAD;
            const th = Math.asin(Math.max(-1, Math.min(1, EE_M * Math.sin(phi))));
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
            return { s: baseS, cx: cw * 0.5 - cam.tx * cw * cam.zoom, cy: ch * 0.52 - cam.ty * ch * cam.zoom };
        }

        function projAtlas(lon, lat, m) {
            const [ex, ey] = equalEarthXY(lon, lat);
            return [m.cx + ex * m.s, m.cy - ey * m.s];
        }

        function globeMetrics() {
            const lam0 = cam.gLon * RAD;
            const phi0 = cam.gLat * RAD;
            return {
                R: Math.min(cw, ch) * 0.415 * Math.min(1.85, Math.max(0.85, 0.96 + (cam.zoom - 1) * 0.45)),
                cx: cw * 0.5 + ptrNorm.x * 5,
                cy: ch * 0.5 + ptrNorm.y * 4,
                lam0, phi0,
                sinL0: Math.sin(lam0), cosL0: Math.cos(lam0),
                sinP0: Math.sin(phi0), cosP0: Math.cos(phi0)
            };
        }

        function rotVecByCam(vx, vy, vz, gm) {
            // Rotate vector around Y by -lam0, then X by +phi0 into screen coordinates
            const x1 = vx * gm.cosL0 - vz * gm.sinL0;
            const z1 = vx * gm.sinL0 + vz * gm.cosL0;
            const y2 = gm.cosP0 * vy - gm.sinP0 * z1;
            const z2 = gm.sinP0 * vy + gm.cosP0 * z1;
            return [x1, y2, z2];
        }

        function projGlobe(lon, lat, gm, alt = 0) {
            const lam = lon * RAD;
            const phi = lat * RAD;
            const dLam = lam - gm.lam0;
            const cosPhi = Math.cos(phi);
            const sinPhi = Math.sin(phi);
            const x3 = cosPhi * Math.sin(dLam);
            const y3 = gm.cosP0 * sinPhi - gm.sinP0 * cosPhi * Math.cos(dLam);
            const z3 = gm.sinP0 * sinPhi + gm.cosP0 * cosPhi * Math.cos(dLam);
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
            const phi = Math.asin(Math.max(-1, Math.min(1, cosC * gm.sinP0 + (dy * sinC * gm.cosP0) / rho)));
            const lam = gm.lam0 + Math.atan2(dx * sinC, rho * gm.cosP0 * cosC - dy * gm.sinP0 * sinC);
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

        function haversineKm(lon1, lat1, lon2, lat2) {
            const dLat = (lat2 - lat1) * RAD;
            const dLon = (lon2 - lon1) * RAD;
            const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * (Math.sin(dLon / 2) ** 2);
            return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
        }

        function formatHubTime(tz) {
            try {
                return new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date());
            } catch (e) {
                return '--:--';
            }
        }

        const CIPHER_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·°';
        const scrambleTimers = new WeakMap();
        function scrambleText(el, target) {
            if (!el) return;
            if (reduceMotion) { el.textContent = target; return; }
            const prev = scrambleTimers.get(el);
            if (prev) cancelAnimationFrame(prev);
            const t0 = performance.now();
            const dur = 230;
            function step(now) {
                const p = Math.min(1, (now - t0) / dur);
                const lock = Math.floor(p * target.length);
                let out = '';
                for (let i = 0; i < target.length; i++) {
                    const ch = target[i];
                    if (i < lock || ch === ' ' || ch === '·') out += ch;
                    else out += CIPHER_GLYPHS[(Math.floor(now * 0.05) + i * 7) % CIPHER_GLYPHS.length];
                }
                el.textContent = out;
                if (p < 1) scrambleTimers.set(el, requestAnimationFrame(step));
                else el.textContent = target;
            }
            scrambleTimers.set(el, requestAnimationFrame(step));
        }

        function refreshTelemetryClock() {
            const h = HUBS[activeHub];
            if (!h || !telClockEl) return;
            telClockEl.textContent = `${formatHubTime(h.tz)} ${h.tzAbbr}`;
        }
        setInterval(refreshTelemetryClock, 15000);

        function bindSpotlightMouse(container) {
            if (!container) return;
            container.addEventListener('pointermove', (e) => {
                const card = e.target.closest('.company-brand-pill, .ledger-row');
                if (!card) return;
                const r = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(1)}px`);
                card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(1)}px`);
            });
        }
        bindSpotlightMouse(corridorGrid);
        bindSpotlightMouse(inspFirms);

        function syncInspector() {
            const h = HUBS[activeHub];
            if (!h) return;
            const isNT = document.body.classList.contains('nt-mode');
            hud.style.setProperty('--hub-accent', h.color);
            const tIdx = TOUR_ORDER.indexOf(activeHub);
            if (inspIndexEl && tIdx !== -1) inspIndexEl.textContent = `0${tIdx + 1}`;
            scrambleText(inspRegion, h.tag);
            scrambleText(inspCoords, h.coords);
            if (inspTitle) inspTitle.textContent = h.title;
            if (inspDesc) inspDesc.textContent = isNT && h.descNt ? h.descNt : h.desc;

            refreshTelemetryClock();
            if (telDistEl) {
                const pk = HUBS.pakistan;
                const km = h.isHQ ? 0 : haversineKm(pk.lon, pk.lat, h.lon, h.lat);
                const distStr = h.isHQ ? 'Origin Base' : `${km.toLocaleString()} km`;
                scrambleText(telDistEl, distStr);
            }
            if (telCountEl) telCountEl.textContent = h.scopeTag || `${h.firms.length} Systems`;

            if (inspFirms) {
                inspFirms.innerHTML = h.firms.map(f => {
                    const hi = highlightFirm && f.name.toLowerCase().includes(highlightFirm.toLowerCase());
                    const cls = `ledger-row${hi ? ' is-focused' : ''}`;
                    const scText = isNT && f.scopeNt ? f.scopeNt : f.scope;
                    const actionHtml = f.url
                        ? `<span class="ledger-action">${f.external ? 'Live ↗' : 'Case Study →'}</span>`
                        : `<span class="ledger-action is-passive">Delivered</span>`;
                    const inner = `<div class="ledger-info"><span class="ledger-name">${f.name}</span><span class="ledger-scope">${scText}</span></div>${actionHtml}`;
                    if (f.url) {
                        const tgt = f.external ? ' target="_blank" rel="noopener noreferrer"' : '';
                        return `<a class="${cls}" href="${f.url}"${tgt}>${inner}</a>`;
                    }
                    return `<div class="${cls}">${inner}</div>`;
                }).join('');
            }

            if (inspExtra) {
                if (h.partners && h.partners.length) {
                    const activeP = h.partners.find(p => highlightFirm && p.name.toLowerCase().includes(highlightFirm.toLowerCase())) || h.partners[0];
                    inspExtra.innerHTML = `<span class="extra-heading">Additional Regional Partners (${h.partners.length})</span>` +
                        `<div class="extra-chip-row">${h.partners.map(p => `<button class="extra-chip${highlightFirm && p.name.toLowerCase().includes(highlightFirm.toLowerCase()) ? ' is-focused' : ''}" data-partner="${p.name}" type="button">${p.name}</button>`).join('')}</div>` +
                        `<span class="extra-partner-note">${activeP.name}: ${activeP.scope}</span>`;
                    inspExtra.querySelectorAll('.extra-chip').forEach(ch => {
                        ch.addEventListener('click', () => {
                            highlightFirm = ch.dataset.partner;
                            syncInspector();
                        });
                    });
                } else if (h.highlights && h.highlights.length) {
                    inspExtra.innerHTML = `<span class="extra-heading">Corridor Architecture Highlights</span>` +
                        `<div class="extra-chip-row">${h.highlights.map(tag => `<span class="extra-chip">${tag}</span>`).join('')}</div>`;
                } else {
                    inspExtra.innerHTML = '';
                }
            }
        }

        function syncSpinButton() {
            if (!spinToggleBtn) return;
            spinToggleBtn.classList.toggle('is-spinning', autoSpin && viewMode === 'globe');
            spinToggleBtn.innerHTML = (autoSpin && viewMode === 'globe')
                ? '<i class="fas fa-pause"></i>'
                : '<i class="fas fa-play"></i>';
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
            syncSpinButton();
            syncInspector();
        }

        // Re-sync inspector copy if user switches between Technical & Plain English
        new MutationObserver(() => syncInspector()).observe(document.body, { attributes: true, attributeFilter: ['class'] });

        function shortestDeltaDeg(fromDeg, toDeg) {
            let d = (toDeg - fromDeg) % 360;
            if (d > 180) d -= 360;
            if (d < -180) d += 360;
            return d;
        }

        function updateReadoutHint() {
            if (!readoutEl) return;
            readoutEl.textContent = viewMode === 'globe'
                ? 'Drag 360° · Scroll to orbit · Hover country'
                : 'Drag to explore · Scroll to zoom · Hover country';
        }

        function focusCameraOnHub(key, keepSpin = false) {
            const h = HUBS[key];
            if (!h) return;
            if (!keepSpin) autoSpin = false;
            spinVel.lon = 0; spinVel.lat = 0;
            if (viewMode === 'atlas' && h.camAtlas) {
                targetCam.zoom = h.camAtlas.zoom;
                targetCam.tx = h.camAtlas.tx;
                targetCam.ty = h.camAtlas.ty;
            } else if (viewMode === 'globe' && h.camGlobe) {
                targetCam.gLon = targetCam.gLon + shortestDeltaDeg(targetCam.gLon, h.camGlobe.lon);
                targetCam.gLat = h.camGlobe.lat;
            }
            syncSpinButton();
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
            // Dwell centered over each hub, then smoothstep glide across oceans between hubs
            if (viewMode === 'globe' && frac > 0.01 && frac < 0.99) {
                const seg = frac * TOUR_ORDER.length;
                const i0 = Math.min(TOUR_ORDER.length - 1, Math.floor(seg));
                const local = seg - i0;
                const c0 = HUBS[TOUR_ORDER[i0]].camGlobe;
                if (i0 >= TOUR_ORDER.length - 1 || local <= 0.52) {
                    targetCam.gLon = targetCam.gLon + shortestDeltaDeg(targetCam.gLon, c0.lon);
                    targetCam.gLat = c0.lat;
                } else {
                    const c1 = HUBS[TOUR_ORDER[i0 + 1]].camGlobe;
                    const tlin = Math.min(1, (local - 0.52) / 0.48);
                    const u = tlin * tlin * (3 - 2 * tlin);
                    const desiredLon = c0.lon + shortestDeltaDeg(c0.lon, c1.lon) * u;
                    targetCam.gLon = targetCam.gLon + shortestDeltaDeg(targetCam.gLon, desiredLon);
                    targetCam.gLat = c0.lat + (c1.lat - c0.lat) * u;
                }
                autoSpin = false;
                syncSpinButton();
            }
        }

        function resetCamera() {
            autoSpin = true;
            spinVel.lon = 0; spinVel.lat = 0;
            const h = HUBS[activeHub] || HUBS.pakistan;
            targetCam = {
                zoom: 1.0, tx: 0, ty: 0,
                gLon: h.camGlobe ? h.camGlobe.lon : 66,
                gLat: h.camGlobe ? h.camGlobe.lat : 28
            };
            syncSpinButton();
            if (reduceMotion) { Object.assign(cam, targetCam); drawFrame(0); }
        }

        if (spinToggleBtn) spinToggleBtn.addEventListener('click', () => {
            autoSpin = !autoSpin;
            if (autoSpin && viewMode !== 'globe') {
                viewMode = 'globe';
                syncDOMStates();
            } else {
                syncSpinButton();
            }
        });
        if (prevStepBtn) prevStepBtn.addEventListener('click', () => {
            const ni = (currentTourIdx - 1 + TOUR_ORDER.length) % TOUR_ORDER.length;
            jumpToMapHub(TOUR_ORDER[ni]);
        });
        if (nextStepBtn) nextStepBtn.addEventListener('click', () => {
            const ni = (currentTourIdx + 1) % TOUR_ORDER.length;
            jumpToMapHub(TOUR_ORDER[ni]);
        });
        hud.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') nextStepBtn?.click();
            else if (e.key === 'ArrowLeft') prevStepBtn?.click();
        });

        projBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                viewMode = btn.dataset.proj || 'globe';
                if (viewMode === 'globe' && HUBS[activeHub]) {
                    focusCameraOnHub(activeHub);
                } else if (viewMode === 'atlas') {
                    targetCam.zoom = 1.0; targetCam.tx = 0; targetCam.ty = 0;
                }
                syncDOMStates();
                updateReadoutHint();
                if (reduceMotion) { Object.assign(cam, targetCam); drawFrame(0); }
            });
        });

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                activeRegion = btn.dataset.region || 'all';
                highlightFirm = '';
                if (activeRegion === 'all') {
                    resetCamera();
                } else {
                    const pick = TOUR_ORDER.find(k => HUBS[k].region === activeRegion && k !== 'pakistan') || TOUR_ORDER[0];
                    if (pick) setHub(pick, '', true);
                }
                syncDOMStates();
                updateReadoutHint();
            });
        });

        timelineStops.forEach(btn => btn.addEventListener('click', () => jumpToMapHub(btn.dataset.hub)));

        brandPills.forEach(pill => {
            const fname = pill.querySelector('.c-name')?.textContent || '';
            pill.addEventListener('mouseenter', () => {
                if (window.innerWidth > 900 && pill.dataset.hub) setHub(pill.dataset.hub, fname, true);
            });
            pill.addEventListener('click', (e) => {
                if (pill.tagName === 'BUTTON' && pill.dataset.hub) {
                    e.preventDefault();
                    jumpToMapHub(pill.dataset.hub, fname);
                }
            });
        });

        ribbonItems.forEach(item => {
            const fname = item.querySelector('.c-brand-name')?.textContent || '';
            item.addEventListener('mouseenter', () => {
                if (window.innerWidth > 900 && item.dataset.hub) setHub(item.dataset.hub, fname, true);
            });
            item.addEventListener('click', () => {
                if (item.dataset.hub) jumpToMapHub(item.dataset.hub, fname);
            });
        });

        if (zoomInBtn) zoomInBtn.addEventListener('click', () => { targetCam.zoom = Math.min(3.4, targetCam.zoom * 1.28); });
        if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => {
            targetCam.zoom = Math.max(1.0, targetCam.zoom / 1.28);
            if (targetCam.zoom <= 1.04) { targetCam.tx = 0; targetCam.ty = 0; }
        });
        if (resetCamBtn) resetCamBtn.addEventListener('click', resetCamera);

        // Trackball drag with weighted angular momentum inertia + country picking
        canvas.addEventListener('pointerdown', (e) => {
            isDragging = true;
            dragMoved = false;
            autoSpin = false;
            spinVel.lon = 0; spinVel.lat = 0;
            lastPtr = { x: e.clientX, y: e.clientY };
            syncSpinButton();
            canvas.setPointerCapture(e.pointerId);
        });

        canvas.addEventListener('pointermove', (e) => {
            const r = canvas.getBoundingClientRect();
            const mx = e.clientX - r.left;
            const my = e.clientY - r.top;
            ptrNorm.x = r.width ? ((mx / r.width) - 0.5) * 2 : 0;
            ptrNorm.y = r.height ? ((my / r.height) - 0.5) * 2 : 0;

            if (isDragging) {
                const dx = e.clientX - lastPtr.x;
                const dy = e.clientY - lastPtr.y;
                if (Math.hypot(dx, dy) > 2) dragMoved = true;
                lastPtr = { x: e.clientX, y: e.clientY };
                if (viewMode === 'globe') {
                    const dLon = -dx * (0.36 / Math.max(0.9, cam.zoom));
                    const dLat = dy * (0.34 / Math.max(0.9, cam.zoom));
                    targetCam.gLon += dLon;
                    targetCam.gLat = Math.max(-72, Math.min(72, targetCam.gLat + dLat));
                    spinVel.lon = dLon * 0.45;
                    spinVel.lat = dLat * 0.45;
                } else {
                    const maxSpan = Math.max(0, (cam.zoom - 1) * 0.45);
                    targetCam.tx = Math.max(-maxSpan - 0.12, Math.min(maxSpan + 0.12, targetCam.tx - dx / (cw * cam.zoom)));
                    targetCam.ty = Math.max(-maxSpan - 0.12, Math.min(maxSpan + 0.12, targetCam.ty - dy / (ch * cam.zoom)));
                }
                return;
            }

            hoverHubKey = '';
            for (let i = 0; i < renderedPins.length; i++) {
                const pin = renderedPins[i];
                if (Math.hypot(mx - pin.x, my - pin.y) <= 19) { hoverHubKey = pin.key; break; }
            }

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
                updateReadoutHint();
                canvas.style.cursor = hoverHubKey ? 'pointer' : 'grab';
            }
        });

        canvas.addEventListener('pointerup', (e) => {
            const wasClick = isDragging && !dragMoved;
            isDragging = false;
            if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
            if (!wasClick) return;
            spinVel.lon = 0; spinVel.lat = 0;
            if (hoverHubKey) { activeRegion = 'all'; setHub(hoverHubKey, '', true); return; }
            if (hoverCountry && CLIENT_COUNTRY_INFO[hoverCountry.id]) {
                activeRegion = 'all';
                setHub(CLIENT_COUNTRY_INFO[hoverCountry.id].hub, '', true);
            }
        });

        canvas.addEventListener('pointerleave', () => {
            isDragging = false;
            hoverCountry = null;
            hoverHubKey = '';
            ptrNorm.x = 0; ptrNorm.y = 0;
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
            new IntersectionObserver((entries) => { inView = entries[0].isIntersecting; }, { threshold: 0.04 }).observe(hud);
        }

        function traceEqualEarthBoundary(m) {
            ctx.beginPath();
            for (let lat = -88; lat <= 88; lat += 4) {
                const [px, py] = projAtlas(-180, lat, m);
                if (lat === -88) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            for (let lat = 88; lat >= -88; lat -= 4) {
                const [px, py] = projAtlas(180, lat, m);
                ctx.lineTo(px, py);
            }
            ctx.closePath();
        }

        const SPACE_STARS = Array.from({ length: 58 }, (_, idx) => {
            const s1 = Math.sin(idx * 12.9898) * 43758.5453;
            const s2 = Math.sin(idx * 78.233) * 19341.1234;
            return [s1 - Math.floor(s1), s2 - Math.floor(s2), 0.14 + (idx % 5) * 0.09, 0.9 + (idx % 3) * 0.45];
        });

        function drawOrbitalRing(t, gm, pass, radiusScale, tiltDeg, rotDeg, speed, col, dotCol) {
            const r = gm.R * radiusScale;
            const tilt = tiltDeg * RAD;
            const rot = rotDeg * RAD;
            const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
            const cosR = Math.cos(rot), sinR = Math.sin(rot);
            const steps = 72;
            let pen = false;
            ctx.beginPath();
            for (let i = 0; i <= steps; i++) {
                const a = (i / steps) * Math.PI * 2;
                const x0 = Math.cos(a) * r;
                const y0 = Math.sin(a) * sinT * r;
                const z0 = Math.sin(a) * cosT;
                if ((z0 >= 0) !== (pass === 'front')) { pen = false; continue; }
                const x = x0 * cosR - y0 * sinR;
                const y = x0 * sinR + y0 * cosR;
                if (!pen) { ctx.moveTo(gm.cx + x, gm.cy + y); pen = true; }
                else ctx.lineTo(gm.cx + x, gm.cy + y);
            }
            ctx.strokeStyle = col;
            ctx.lineWidth = pass === 'front' ? 1.0 : 0.65;
            ctx.stroke();

            // Orbiting telemetry node with fading plasma tail
            for (let k = 0; k < 4; k++) {
                const sa = t * speed - k * 0.085 * Math.sign(speed || 1);
                const sz0 = Math.sin(sa) * cosT;
                if ((sz0 >= 0) !== (pass === 'front')) continue;
                const sx0 = Math.cos(sa) * r;
                const sy0 = Math.sin(sa) * sinT * r;
                const sx = sx0 * cosR - sy0 * sinR;
                const sy = sx0 * sinR + sy0 * cosR;
                ctx.beginPath();
                ctx.arc(gm.cx + sx, gm.cy + sy, Math.max(0.8, (pass === 'front' ? 2.6 : 1.7) - k * 0.45), 0, Math.PI * 2);
                ctx.fillStyle = k === 0 && pass === 'front' ? dotCol : `rgba(255, 255, 255, ${(0.36 - k * 0.08).toFixed(2)})`;
                ctx.fill();
            }
        }

        function drawTangentRipple(lon, lat, gm, radiusFrac, color, alpha, lw) {
            const phi = lat * RAD;
            const lam = lon * RAD;
            const n = [Math.cos(phi) * Math.sin(lam), Math.sin(phi), Math.cos(phi) * Math.cos(lam)];
            const e = [Math.cos(lam), 0, -Math.sin(lam)];
            const u = [-Math.sin(phi) * Math.sin(lam), Math.cos(phi), -Math.sin(phi) * Math.cos(lam)];
            ctx.beginPath();
            let pen = false;
            const segs = 22;
            for (let i = 0; i <= segs; i++) {
                const a = (i / segs) * Math.PI * 2;
                const ca = Math.cos(a) * radiusFrac;
                const sa = Math.sin(a) * radiusFrac;
                const vx = n[0] + ca * e[0] + sa * u[0];
                const vy = n[1] + ca * e[1] + sa * u[1];
                const vz = n[2] + ca * e[2] + sa * u[2];
                const len = Math.hypot(vx, vy, vz) || 1;
                const rv = rotVecByCam(vx / len, vy / len, vz / len, gm);
                if (rv[2] < -0.02) { pen = false; continue; }
                const sx = gm.cx + rv[0] * gm.R;
                const sy = gm.cy - rv[1] * gm.R;
                if (!pen) { ctx.moveTo(sx, sy); pen = true; } else ctx.lineTo(sx, sy);
            }
            ctx.strokeStyle = color;
            ctx.globalAlpha = alpha;
            ctx.lineWidth = lw;
            ctx.stroke();
            ctx.globalAlpha = 1;
        }

        function drawFrame(now) {
            if (inView && cw > 0 && ch > 0) {
                const t = reduceMotion ? 0.35 : now * 0.001;

                if (viewMode === 'globe' && !isDragging && !reduceMotion) {
                    if (autoSpin) targetCam.gLon += 0.075;
                    else if (Math.abs(spinVel.lon) > 0.01 || Math.abs(spinVel.lat) > 0.01) {
                        targetCam.gLon += spinVel.lon;
                        targetCam.gLat = Math.max(-72, Math.min(72, targetCam.gLat + spinVel.lat));
                        spinVel.lon *= 0.91;
                        spinVel.lat *= 0.91;
                    }
                }
                cam.zoom += (targetCam.zoom - cam.zoom) * 0.13;
                cam.tx += (targetCam.tx - cam.tx) * 0.13;
                cam.ty += (targetCam.ty - cam.ty) * 0.13;
                cam.gLon += (targetCam.gLon - cam.gLon) * 0.11;
                cam.gLat += (targetCam.gLat - cam.gLat) * 0.11;

                if (camReadout) {
                    let normLon = ((cam.gLon + 180) % 360 + 360) % 360 - 180;
                    const ew = normLon >= 0 ? 'E' : 'W';
                    const ns = cam.gLat >= 0 ? 'N' : 'S';
                    const nextTxt = viewMode === 'globe'
                        ? `LON ${String(Math.abs(normLon).toFixed(1)).padStart(5, '0')}°${ew} · LAT ${Math.abs(cam.gLat).toFixed(1)}°${ns} · ${cam.zoom.toFixed(2)}×`
                        : `ATLAS EQUAL EARTH · ZOOM ${cam.zoom.toFixed(2)}×`;
                    if (nextTxt !== lastCamText) {
                        camReadout.textContent = nextTxt;
                        lastCamText = nextTxt;
                    }
                }

                ctx.clearRect(0, 0, cw, ch);
                const gm = viewMode === 'globe' ? globeMetrics() : null;
                const am = viewMode === 'atlas' ? atlasMetrics() : null;
                const activeHex = (HUBS[activeHub] && HUBS[activeHub].color) || '#34d399';
                // Solar key light subtly responsive to cursor parallax
                const sunX = -0.52 + ptrNorm.x * 0.16;
                const sunY = 0.42 - ptrNorm.y * 0.14;
                const sunZ = 0.74;
                const sunMag = Math.hypot(sunX, sunY, sunZ);
                const Lvec = [sunX / sunMag, sunY / sunMag, sunZ / sunMag];

                if (viewMode === 'globe') {
                    // Ambient parallax starfield outside sphere
                    SPACE_STARS.forEach(([sx, sy, sa, size], idx) => {
                        const px = sx * cw - ptrNorm.x * 6 * (size - 0.5);
                        const py = sy * ch - ptrNorm.y * 4 * (size - 0.5);
                        if (Math.hypot(px - gm.cx, py - gm.cy) < gm.R * 1.05) return;
                        const tw = sa * (0.62 + 0.38 * Math.sin(t * 1.6 + idx * 0.7));
                        ctx.fillStyle = idx % 7 === 0 ? `rgba(255, 186, 73, ${(tw * 0.9).toFixed(2)})` : `rgba(226, 232, 240, ${tw.toFixed(2)})`;
                        ctx.fillRect(px, py, size, size);
                    });
                    // Back-pass tilted 3D satellite rings
                    drawOrbitalRing(t, gm, 'back', 1.15, 22, -18, 0.44, 'rgba(255, 186, 73, 0.15)', '#ffba49');
                    drawOrbitalRing(t, gm, 'back', 1.24, 14, 19, -0.32, 'rgba(56, 189, 248, 0.12)', '#38bdf8');
                }

                // 1. Ocean Sphere / Equal Earth Cartography
                ctx.save();
                if (viewMode === 'globe') {
                    // Outer atmospheric Rayleigh + solar limb halo
                    const atmoG = ctx.createRadialGradient(gm.cx, gm.cy, gm.R * 0.88, gm.cx, gm.cy, gm.R * 1.22);
                    atmoG.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
                    atmoG.addColorStop(0.55, 'rgba(255, 186, 73, 0.08)');
                    atmoG.addColorStop(1, 'rgba(0, 0, 0, 0)');
                    ctx.fillStyle = atmoG;
                    ctx.beginPath();
                    ctx.arc(gm.cx, gm.cy, gm.R * 1.22, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.beginPath();
                    ctx.arc(gm.cx, gm.cy, gm.R, 0, Math.PI * 2);
                    const ocG = ctx.createRadialGradient(
                        gm.cx - gm.R * (0.42 - ptrNorm.x * 0.12),
                        gm.cy - gm.R * (0.36 - ptrNorm.y * 0.1),
                        gm.R * 0.06,
                        gm.cx + gm.R * 0.14,
                        gm.cy + gm.R * 0.14,
                        gm.R * 1.08
                    );
                    ocG.addColorStop(0, '#162d54');
                    ocG.addColorStop(0.45, '#0a1529');
                    ocG.addColorStop(0.84, '#050a14');
                    ocG.addColorStop(1, '#020409');
                    ctx.fillStyle = ocG;
                    ctx.fill();
                    ctx.clip();
                } else {
                    traceEqualEarthBoundary(am);
                    const eaG = ctx.createRadialGradient(am.cx, am.cy - am.s * 0.3, am.s * 0.2, am.cx, am.cy, am.s * 3.1);
                    eaG.addColorStop(0, '#0e1c34');
                    eaG.addColorStop(0.65, '#060c18');
                    eaG.addColorStop(1, '#03050a');
                    ctx.fillStyle = eaG;
                    ctx.fill();
                    ctx.strokeStyle = 'rgba(255, 186, 73, 0.28)';
                    ctx.lineWidth = 1.2;
                    ctx.stroke();
                    ctx.clip();
                }

                // Meridians & Parallels
                ctx.strokeStyle = 'rgba(148, 163, 184, 0.075)';
                ctx.lineWidth = 0.65;
                for (let lon = -150; lon <= 150; lon += 30) {
                    ctx.beginPath();
                    let pen = false;
                    for (let lat = -84; lat <= 84; lat += 6) {
                        const pt = viewMode === 'atlas' ? projAtlas(lon, lat, am) : projGlobe(lon, lat, gm);
                        if (viewMode === 'globe' && pt[2] < -0.02) { pen = false; continue; }
                        if (!pen) { ctx.moveTo(pt[0], pt[1]); pen = true; } else ctx.lineTo(pt[0], pt[1]);
                    }
                    ctx.stroke();
                }
                for (let lat = -60; lat <= 60; lat += 30) {
                    ctx.beginPath();
                    let pen = false;
                    for (let lon = -180; lon <= 180; lon += 6) {
                        const pt = viewMode === 'atlas' ? projAtlas(lon, lat, am) : projGlobe(lon, lat, gm);
                        if (viewMode === 'globe' && pt[2] < -0.02) { pen = false; continue; }
                        if (!pen) { ctx.moveTo(pt[0], pt[1]); pen = true; } else ctx.lineTo(pt[0], pt[1]);
                    }
                    ctx.stroke();
                }

                // 2. Render 176 Real Sovereign Polygons with 3D Spherical Light Falloff
                for (let cIdx = 0; cIdx < countries.length; cIdx++) {
                    const country = countries[cIdx];
                    const ci = CLIENT_COUNTRY_INFO[country.id];
                    const isHov = hoverCountry && hoverCountry.id === country.id;
                    const hubObj = ci ? HUBS[ci.hub] : null;
                    const regDim = ci && activeRegion !== 'all' && hubObj && hubObj.region !== activeRegion;
                    const isFocusCountry = ci && (ci.hub === activeHub || (activeHub === 'usa-west' && country.id === '840'));

                    let ndotl = 0.65;
                    if (viewMode === 'globe' && country.n3) {
                        const rv = rotVecByCam(country.n3[0], country.n3[1], country.n3[2], gm);
                        if (rv[2] < -0.45) continue;
                        ndotl = Math.max(0.15, Math.min(1.0, (rv[0] * Lvec[0] + rv[1] * Lvec[1] + rv[2] * Lvec[2]) * 0.72 + 0.42));
                    }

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
                            if (k === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]);
                            visiblePts++;
                        }
                        ctx.closePath();
                    }
                    if (!visiblePts) continue;

                    if (ci && !regDim) {
                        const alpha = isFocusCountry ? 0.36 : 0.21;
                        ctx.fillStyle = `rgba(${ci.rgb}, ${alpha})`;
                        ctx.fill();
                        ctx.strokeStyle = isFocusCountry ? '#ffffff' : `rgba(${ci.rgb}, ${(0.72 * ndotl + 0.2).toFixed(2)})`;
                        ctx.lineWidth = isFocusCountry ? 1.45 : 0.95;
                        ctx.stroke();
                    } else if (isHov) {
                        ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
                        ctx.fill();
                        ctx.strokeStyle = 'rgba(255, 186, 73, 0.85)';
                        ctx.lineWidth = 1.25;
                        ctx.stroke();
                    } else {
                        const lit = Math.round(13 + ndotl * 18);
                        ctx.fillStyle = `rgb(${lit}, ${Math.round(lit * 1.38)}, ${Math.round(lit * 2.15)})`;
                        ctx.fill();
                        ctx.strokeStyle = `rgba(148, 163, 184, ${(0.14 + ndotl * 0.16).toFixed(2)})`;
                        ctx.lineWidth = 0.62;
                        ctx.stroke();
                    }
                }

                // 2B. Rotating 3D Fibonacci Topographic Land-Relief Matrix (Stripe x NASA style!)
                if (viewMode === 'globe') {
                    for (let i = 0; i < LAND_DOTS.length; i++) {
                        const d = LAND_DOTS[i];
                        const rv = rotVecByCam(d.x, d.y, d.z, gm);
                        if (rv[2] < 0.03) continue;
                        const ndotl = Math.max(0.08, rv[0] * Lvec[0] + rv[1] * Lvec[1] + rv[2] * Lvec[2]);
                        const sx = gm.cx + rv[0] * gm.R;
                        const sy = gm.cy - rv[1] * gm.R;
                        const isFocusDot = d.ci && (d.ci.hub === activeHub || (activeHub === 'usa-west' && d.cid === '840'));
                        if (isFocusDot) {
                            ctx.fillStyle = `rgba(${d.ci.rgb}, ${(0.55 + ndotl * 0.4).toFixed(2)})`;
                            ctx.fillRect(sx - 0.9, sy - 0.9, 1.85, 1.85);
                        } else if (d.ci) {
                            ctx.fillStyle = `rgba(${d.ci.rgb}, ${(0.28 + ndotl * 0.32).toFixed(2)})`;
                            ctx.fillRect(sx - 0.7, sy - 0.7, 1.45, 1.45);
                        } else {
                            ctx.fillStyle = `rgba(148, 197, 255, ${(0.06 + ndotl * 0.24).toFixed(2)})`;
                            ctx.fillRect(sx - 0.55, sy - 0.55, 1.15, 1.15);
                        }
                    }

                    // Fresnel inner atmospheric scatter rim (gives unmistakable 3D sphere volume!)
                    const innerFresnel = ctx.createRadialGradient(
                        gm.cx - gm.R * 0.14, gm.cy - gm.R * 0.12, gm.R * 0.72,
                        gm.cx, gm.cy, gm.R
                    );
                    innerFresnel.addColorStop(0, 'rgba(0, 0, 0, 0)');
                    innerFresnel.addColorStop(0.68, 'rgba(56, 189, 248, 0.05)');
                    innerFresnel.addColorStop(0.92, 'rgba(125, 211, 252, 0.22)');
                    innerFresnel.addColorStop(1, 'rgba(255, 186, 73, 0.28)');
                    ctx.fillStyle = innerFresnel;
                    ctx.beginPath();
                    ctx.arc(gm.cx, gm.cy, gm.R, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();

                // Crisp planetary horizon stroke & orbital perimeter degree scale outside clip
                if (viewMode === 'globe') {
                    ctx.beginPath();
                    ctx.arc(gm.cx, gm.cy, gm.R, 0, Math.PI * 2);
                    ctx.strokeStyle = 'rgba(125, 211, 252, 0.34)';
                    ctx.lineWidth = 1.15;
                    ctx.stroke();

                    // Surgical azimuth degree ticks rotating subtly with longitude
                    const tickR0 = gm.R * 1.035;
                    const rotBase = -cam.gLon * RAD * 0.25;
                    for (let dg = 0; dg < 360; dg += 10) {
                        const a = rotBase + dg * RAD;
                        const major = dg % 30 === 0;
                        const len = major ? 6.5 : 3.2;
                        ctx.beginPath();
                        ctx.moveTo(gm.cx + Math.cos(a) * tickR0, gm.cy + Math.sin(a) * tickR0);
                        ctx.lineTo(gm.cx + Math.cos(a) * (tickR0 + len), gm.cy + Math.sin(a) * (tickR0 + len));
                        ctx.strokeStyle = major ? 'rgba(255, 186, 73, 0.28)' : 'rgba(148, 163, 184, 0.14)';
                        ctx.lineWidth = major ? 1.1 : 0.7;
                        ctx.stroke();
                    }
                }

                // 3. Elevated Great-Circle Flight Arcs + Surface Shadow Tracks + Comet Packets
                ROUTES.forEach(([fromK, toK], rIdx) => {
                    const h1 = HUBS[fromK];
                    const h2 = HUBS[toK];
                    const isFocused = activeHub === toK || activeHub === fromK || activeRegion === h2.region;
                    const isDim = activeRegion !== 'all' && h2.region !== activeRegion;
                    if (isDim) return;

                    const steps = 46;
                    const arcPts = [];
                    const gndPts = [];
                    for (let s = 0; s <= steps; s++) {
                        const u = s / steps;
                        const [lon, lat] = slerpLonLat(h1, h2, u);
                        const arcLift = Math.sin(u * Math.PI);
                        if (viewMode === 'atlas') {
                            const [px, py] = projAtlas(lon, lat, am);
                            const [ax, ay] = projAtlas(h1.lon, h1.lat, am);
                            const [bx, by] = projAtlas(h2.lon, h2.lat, am);
                            const span = Math.hypot(bx - ax, by - ay);
                            gndPts.push([px, py, 1]);
                            arcPts.push([px, py - arcLift * Math.min(ch * 0.22, span * 0.22), 1]);
                        } else {
                            gndPts.push(projGlobe(lon, lat, gm, 0.002));
                            arcPts.push(projGlobe(lon, lat, gm, arcLift * 0.16));
                        }
                    }

                    // Crust ground track beneath elevated arc for true 3D elevation depth
                    ctx.beginPath();
                    let penG = false;
                    for (let i = 0; i < gndPts.length; i++) {
                        const gp = gndPts[i];
                        if (viewMode === 'globe' && gp[2] < 0) { penG = false; continue; }
                        if (!penG) { ctx.moveTo(gp[0], gp[1]); penG = true; } else ctx.lineTo(gp[0], gp[1]);
                    }
                    ctx.strokeStyle = isFocused ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.05)';
                    ctx.lineWidth = isFocused ? 0.9 : 0.6;
                    ctx.setLineDash([2, 4]);
                    ctx.stroke();
                    ctx.setLineDash([]);

                    // Elevated glowing orbital beam
                    ctx.beginPath();
                    let pen = false;
                    for (let i = 0; i < arcPts.length; i++) {
                        const pt = arcPts[i];
                        if (viewMode === 'globe' && pt[2] < -0.02) { pen = false; continue; }
                        if (!pen) { ctx.moveTo(pt[0], pt[1]); pen = true; } else ctx.lineTo(pt[0], pt[1]);
                    }
                    ctx.strokeStyle = isFocused ? h2.color : 'rgba(255, 186, 73, 0.34)';
                    ctx.lineWidth = isFocused ? 2.1 : 1.05;
                    if (!isFocused) ctx.setLineDash([4, 4]);
                    ctx.stroke();
                    ctx.setLineDash([]);

                    // Multi-bead comet tail flowing along corridor
                    const baseU = (t * (isFocused ? 0.44 : 0.26) + rIdx * 0.19) % 1;
                    const tailLen = isFocused ? 6 : 3;
                    for (let b = 0; b < tailLen; b++) {
                        const bu = (baseU - b * 0.014 + 1) % 1;
                        const bIdx = Math.min(arcPts.length - 1, Math.floor(bu * steps));
                        const bp = arcPts[bIdx];
                        if (viewMode !== 'atlas' && bp[2] < 0) continue;
                        const fade = 1 - b / tailLen;
                        ctx.beginPath();
                        ctx.arc(bp[0], bp[1], Math.max(0.9, (isFocused ? 3.5 : 2.3) * fade), 0, Math.PI * 2);
                        ctx.fillStyle = b === 0 ? '#ffffff' : h2.color;
                        ctx.globalAlpha = b === 0 ? 1 : fade * 0.72;
                        if (b === 0) { ctx.shadowColor = h2.color; ctx.shadowBlur = 10; }
                        ctx.fill();
                        ctx.shadowBlur = 0;
                        ctx.globalAlpha = 1;
                    }
                });

                // 4. 3D Tangent Ripples, Normal Elevation Stems, Target Reticle & Smart Labels
                renderedPins = [];
                Object.entries(HUBS).forEach(([key, hub]) => {
                    const isDim = activeRegion !== 'all' && hub.region !== activeRegion;
                    if (isDim) return;
                    const ptBase = viewMode === 'atlas' ? projAtlas(hub.lon, hub.lat, am) : projGlobe(hub.lon, hub.lat, gm, 0.005);
                    if (viewMode === 'globe' && ptBase[2] < 0.02) return;
                    const [bx, by] = ptBase;
                    if (bx < 8 || bx > cw - 8 || by < 8 || by > ch - 8) return;

                    const isAct = key === activeHub || key === hoverHubKey;
                    const ptTop = viewMode === 'globe'
                        ? projGlobe(hub.lon, hub.lat, gm, isAct ? 0.068 : (hub.isHQ ? 0.05 : 0.026))
                        : [bx, by - (isAct ? 14 : 6), 1];
                    const [px, py] = ptTop;
                    renderedPins.push({ key, x: px, y: py });

                    const pulsePhase = (t * 1.3) % 1;
                    if (viewMode === 'globe') {
                        drawTangentRipple(hub.lon, hub.lat, gm, 0.015 + pulsePhase * (isAct ? 0.065 : 0.04), hub.color, (1 - pulsePhase) * (isAct ? 0.85 : 0.42), isAct ? 1.5 : 1.0);
                    } else {
                        ctx.beginPath();
                        ctx.arc(bx, by, 4 + pulsePhase * (isAct ? 18 : 12), 0, Math.PI * 2);
                        ctx.strokeStyle = hub.color;
                        ctx.globalAlpha = (1 - pulsePhase) * 0.6;
                        ctx.lineWidth = 1.3;
                        ctx.stroke();
                        ctx.globalAlpha = 1;
                    }

                    // 3D normal elevation stem rising from surface
                    ctx.beginPath();
                    ctx.moveTo(bx, by);
                    ctx.lineTo(px, py);
                    ctx.strokeStyle = hub.color;
                    ctx.globalAlpha = isAct ? 0.92 : 0.65;
                    ctx.lineWidth = isAct ? 2.0 : 1.25;
                    ctx.stroke();
                    ctx.globalAlpha = 1;

                    // Illuminated beacon head
                    ctx.beginPath();
                    ctx.arc(px, py, isAct ? 5.0 : 3.5, 0, Math.PI * 2);
                    ctx.fillStyle = hub.color;
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 1.5;
                    ctx.fill();
                    ctx.stroke();

                    // Target acquisition micro-brackets on active/hovered hub
                    if (isAct) {
                        const br = 10 + Math.sin(t * 4) * 1.2;
                        const bl = 4.2;
                        ctx.strokeStyle = hub.color;
                        ctx.lineWidth = 1.2;
                        ctx.beginPath();
                        ctx.moveTo(px - br, py - br + bl); ctx.lineTo(px - br, py - br); ctx.lineTo(px - br + bl, py - br);
                        ctx.moveTo(px + br - bl, py - br); ctx.lineTo(px + br, py - br); ctx.lineTo(px + br, py - br + bl);
                        ctx.moveTo(px - br, py + br - bl); ctx.lineTo(px - br, py + br); ctx.lineTo(px - br + bl, py + br);
                        ctx.moveTo(px + br - bl, py + br); ctx.lineTo(px + br, py + br); ctx.lineTo(px + br, py + br - bl);
                        ctx.stroke();
                    }

                    // De-colliding cartographic label (keeps clear of right-side controls on mobile & desktop)
                    if (cw >= 430 || isAct || hub.isHQ) {
                        const nearRightControls = cw < 430 ? px > cw * 0.52 : px > cw - 125;
                        const toLeft = nearRightControls || key === 'usa-west' || key === 'australia';
                        const up = (py > 48) && (key === 'europe' || key === 'usa-east' || nearRightControls);
                        const lx = px + (toLeft ? -11 : 11);
                        const ly = py + (up ? -11 : 11);
                        ctx.beginPath();
                        ctx.moveTo(px, py);
                        ctx.lineTo(lx, ly);
                        ctx.lineTo(lx + (toLeft ? -10 : 10), ly);
                        ctx.strokeStyle = isAct ? hub.color : 'rgba(255, 255, 255, 0.36)';
                        ctx.lineWidth = isAct ? 1.2 : 0.8;
                        ctx.stroke();

                        ctx.font = `${isAct ? '700' : '600'} ${isAct ? '11.5px' : '10.5px'} "Space Grotesk", "Outfit", sans-serif`;
                        ctx.textAlign = toLeft ? 'right' : 'left';
                        ctx.textBaseline = 'middle';
                        const tx = lx + (toLeft ? -13 : 13);
                        ctx.lineJoin = 'round';
                        ctx.lineWidth = 3.2;
                        ctx.strokeStyle = 'rgba(3, 5, 11, 0.9)';
                        ctx.strokeText(hub.code, tx, ly);
                        ctx.fillStyle = isAct ? '#ffffff' : 'rgba(226, 232, 240, 0.85)';
                        ctx.fillText(hub.code, tx, ly);
                        ctx.textAlign = 'left';
                    }
                });

                if (viewMode === 'globe') {
                    drawOrbitalRing(t, gm, 'front', 1.15, 22, -18, 0.44, `rgba(255, 186, 73, 0.28)`, activeHex);
                    drawOrbitalRing(t, gm, 'front', 1.24, 14, 19, -0.32, 'rgba(56, 189, 248, 0.2)', '#38bdf8');
                }
            }
            if (!reduceMotion) requestAnimationFrame(drawFrame);
        }

        let mapScrollTick = false;
        window.addEventListener('scroll', () => {
            if (!mapScrollTick) {
                requestAnimationFrame(() => { onMapScroll(); mapScrollTick = false; });
                mapScrollTick = true;
            }
        }, { passive: true });
        window.addEventListener('resize', () => { resizeMap(); onMapScroll(); });
        resizeMap();
        setHub(TOUR_ORDER[0], '', false);
        autoSpin = !reduceMotion;
        syncSpinButton();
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

    // ─── Lightbox Zoom Trigger for Reviewer Buttons ───
    document.querySelectorAll('.rev-zoom-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.closest('.reviewer-card')?.querySelector('.lightbox-trigger')?.click();
        });
    });

    // ─── Case Studies / Projects: Sticky Scroll Showcase + 24-System Workbench ──────
    const projectsSec = document.getElementById('projects');
    const projectsTrack = document.getElementById('projectsTrack');
    const projectsPin = document.querySelector('.projects-sticky-pin');
    const projectCards = [...document.querySelectorAll('.case-study-feature-card')];
    const filterButtons = [...document.querySelectorAll('.project-filter-btn')];
    const toggleProjectsBtn = document.getElementById('toggleProjectsBtn');
    const toggleProjectsBtnText = document.getElementById('toggleProjectsBtnText');
    const projectsCountIndicator = document.getElementById('projectsCountIndicator');
    const cwbHost = document.getElementById('caseWorkbench');

    if (projectCards.length && cwbHost && projectsSec) {
        const CAT_LABELS = {
            all: 'All Systems',
            ai: 'AI Agents & LLMs',
            cloud: 'Cloud & Infrastructure',
            data: 'Vector & Data Systems',
            enterprise: 'Enterprise SaaS',
            research: 'AI Research & Robotics'
        };

        const COMPACT_HOOKS = {
            'ambica-dovetail': ['37 Modules', '100% Paperless Transition · 37 Modules'],
            'ranbval-social': ['30-Day Streaks', '100% Voice AI Proxy · Zero-Trust Vault'],
            'ranbval-conversations': ['Pinecone <100ms', 'Single Client Layer · <100ms Vector Memory'],
            'ranbval-core': ['100% CI Tests', 'Zero Plaintext Keys · 100% CI Coverage'],
            'transact-ultd': ['<850ms Voice', '<850ms Voice Latency · 5-Rep Smart Routing'],
            'terry-accounting': ['88.5% Faster', '88.5% Manual Entry Cut · 99.4% OCR'],
            'qira-ai': ['468+ 3D Mesh', '468+ 3D Landmarks · <100ms TTS Cache'],
            'petroski-physio': ['100% Sync', '1-Click Slack Approvals · 1-Way CRM Guard'],
            'ballyhass-booking': ['100% Reliable', '100% Deterministic Output · <480ms Live API'],
            'prospect-intelligence': ['90%+ Cost Cut', '90%+ Token Cost Cut · <840ms Cache'],
            'hddisenos-automation': ['57 AI Flows', '60% Workload Cut · 57 Live Pipelines'],
            'django-voice-agent': ['<800ms Voice', '<800ms Voice Latency · 78% Booking Speedup'],
            'coreimmersive-film': ['99.2% PDF Acc.', '99.2% PDF Accuracy · 4.2s Parse Speed'],
            '2456-ai-platform': ['<25ms Search', '<25ms Vector Search · <50ms FastAPI'],
            'qpharma-data-platform': ['10M+ Records', '10M+ Daily Records · 99.98% Pipeline SLA'],
            'seanz-law-firm': ['94.2% Intake', '<850ms Response · 94.2% Completion Rate'],
            'jericho-ai-multicloud': ['38.4% Saved', '38.4% Cost Cut · 5-Cloud Unified Fabric'],
            'instamail-ai': ['97.4% Recall', '<18.2ms p95 Latency · 97.4% Recall@10'],
            'mvtec-defect-benchmark': ['89.6% AUROC', '89.6% Image AUROC · 0.777 Peak Patch IoU'],
            'robust-federated-perception': ['0.710 Clean', '0.710 Clean Acc. · 0.706 Worst-Case Acc.'],
            'unsw-intrusion-detection': ['98.67% IDS', '98.67% Binary Accuracy · 15 Features'],
            'husky-slam-navigation': ['50 Hz SLAM', '50 Hz Odometry Loop · 20 mm SLAM Grid'],
            'hector-quadrotor-uav': ['100 Hz UAV', '100 Hz Attitude PID · 6-DOF Dynamics'],
            'universal-ai-reel-generator': ['<3m Video', '<3 Min Render · 99.4% Audio-Visual Sync']
        };

        const TOUR_SLUGS = [
            'ambica-dovetail',
            'ranbval-social',
            'transact-ultd',
            'seanz-law-firm',
            '2456-ai-platform',
            'qpharma-data-platform',
            'hddisenos-automation',
            'hector-quadrotor-uav'
        ];

        function resolveCardAccent(card) {
            const raw = card.style.borderLeftColor || card.getAttribute('style') || '';
            if (raw.includes('--accent-cyan')) return '#38bdf8';
            if (raw.includes('--accent')) return '#ffba49';
            const m = raw.match(/#[0-9a-fA-F]{3,8}|rgb\([^)]+\)/);
            return m ? m[0] : '#ffba49';
        }

        const CATALOG = projectCards.map((card, idx) => {
            const slug = card.dataset.projectSlug || `sys-${idx + 1}`;
            const titleLink = card.querySelector('h3.case-title a');
            const title = (titleLink?.textContent || '').trim();
            const shortTitle = title.split(':')[0].trim();
            const stats = [...card.querySelectorAll('.case-stat-item')].map(s => ({
                val: (s.querySelector('.case-stat-val')?.textContent || '').trim(),
                lbl: (s.querySelector('.case-stat-lbl')?.textContent || '').trim()
            }));
            const hooks = COMPACT_HOOKS[slug];
            const primaryKpi = hooks ? hooks[0] : (stats[0] ? `${stats[0].val} ${stats[0].lbl}` : 'Verified');
            const outcomeLine = hooks ? hooks[1] : stats.slice(0, 2).map(s => `${s.val} ${s.lbl}`).join(' · ');
            const tags = [...card.querySelectorAll('.case-tag')].map(t => t.innerHTML);
            const tagText = [...card.querySelectorAll('.case-tag')].map(t => t.textContent.trim()).join(' ');
            const badgeText = (card.querySelector('.case-badge-pill span')?.textContent || '').trim();
            const badgeIconHtml = card.querySelector('.case-badge-pill i')?.outerHTML || '<i class="fas fa-microchip"></i>';
            const descTech = (card.querySelector('.case-desc.tech-only')?.textContent || '').trim();
            const descNt = (card.querySelector('.case-desc.nt-only')?.textContent || descTech).trim();
            const img = card.querySelector('.case-card-thumb img');
            return {
                idx: idx + 1,
                slug,
                category: card.dataset.category || 'ai',
                accent: resolveCardAccent(card),
                badgeHtml: `${badgeIconHtml} <span>${badgeText}</span>`,
                badgeShort: badgeText.split('·')[0].trim(),
                readTime: (card.querySelector('.case-read-time')?.innerHTML || '<i class="far fa-clock"></i> Deep Dive').trim(),
                imgSrc: img?.getAttribute('src') || '',
                imgAlt: img?.getAttribute('alt') || shortTitle,
                title,
                shortTitle,
                url: titleLink?.getAttribute('href') || 'case-studies/index.html',
                descTech,
                descNt,
                stats,
                primaryKpi,
                outcomeLine,
                tags,
                actionsHtml: card.querySelector('.case-actions')?.innerHTML || '',
                searchBlob: `${title} ${badgeText} ${descTech} ${descNt} ${tagText}`.toLowerCase()
            };
        });

        const sysTagEl = document.getElementById('cwbSysTag');
        const exploredBadgeEl = document.getElementById('cwbExploredBadge');
        const searchEl = document.getElementById('cwbSearchInput');
        const autoBtn = document.getElementById('cwbAutoBtn');
        const prevBtn = document.getElementById('cwbPrevBtn');
        const nextBtn = document.getElementById('cwbNextBtn');
        const counterBigEl = document.getElementById('cwbCounterBig');
        const counterBadge = document.getElementById('cwbCounterBadge');
        const ghostNumEl = document.getElementById('cwbGhostNum');
        const stageImg = document.getElementById('cwbStageImg');
        const heroStatValEl = document.getElementById('cwbHeroStatVal');
        const heroStatLblEl = document.getElementById('cwbHeroStatLbl');
        const visualFrameEl = cwbHost.querySelector('.cwb-visual-frame');
        if (visualFrameEl) {
            visualFrameEl.addEventListener('pointermove', (e) => {
                const r = visualFrameEl.getBoundingClientRect();
                visualFrameEl.style.setProperty('--vx', `${(e.clientX - r.left).toFixed(1)}px`);
                visualFrameEl.style.setProperty('--vy', `${(e.clientY - r.top).toFixed(1)}px`);
            });
        }
        const stagePill = document.getElementById('cwbStagePill');
        const stageTime = document.getElementById('cwbStageTime');
        const outcomeMainEl = document.getElementById('cwbOutcomeMain');
        const stageTitle = document.getElementById('cwbStageTitle');
        const stageDesc = document.getElementById('cwbStageDesc');
        const stageKpis = document.getElementById('cwbStageKpis');
        const stageTags = document.getElementById('cwbStageTags');
        const stageActions = document.getElementById('cwbStageActions');
        const deckCountEl = document.getElementById('cwbDeckCount');
        const bankTabsEl = document.getElementById('cwbBankTabs');
        const listEl = document.getElementById('cwbList');
        const progressFill = document.getElementById('cwbProgressFill');

        const BANK_SIZE = 6;
        let currentFilter = 'all';
        let searchQuery = '';
        let filteredItems = CATALOG;
        let activeSlug = CATALOG[0]?.slug || '';
        let currentBank = 0;
        const exploredSlugs = new Set([activeSlug]);
        let autoTimer = null;
        let lastScrollChapterIdx = -1;
        let manualLockUntil = 0;

        function highlightNarrative(rawText) {
            if (!rawText) return '';
            const safe = rawText
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;');
            let count = 0;
            const pattern = /(?:&lt;)?\d+(?:[.,]\d+)?(?:\+|%|ms|s|Hz|mm|m|x|M\+|k\+|K\+|-[A-Za-z]+)(?=\s|,|\.|;|\)|$)|\b\d{1,3}(?:,\d{3})+\+?|\b(?:NetSuite SuiteQL|GCP Cloud Run|Zero-Trust|zero-downtime|Multi-Persona|Autonomous AI|Pinecone|MongoDB HNSW|AWS Glue|PySpark|Coolify|ROS2|Twilio SIP|FastAPI|LangGraph|WhisperX|Resemble-Enhance|AUROC|Byzantine|ANOVA|Gazebo|Slam|SLAM|Qdrant|Celery|Stripe|HIPAA|paperless|real-time|sub-second|manual entry|cost reduction|savings|automated|instant|single client|eliminated|zero plaintext|digital operations|cloud-native|daily records|one-way|zero clinical)\b/gi;
            return safe.replace(pattern, (match) => {
                if (count >= 7 || match.length < 2) return match;
                count++;
                return `<mark class="cwb-hl">${match}</mark>`;
            });
        }

        function stopAutoCycle() {
            if (autoTimer) {
                clearInterval(autoTimer);
                autoTimer = null;
            }
            if (autoBtn) {
                autoBtn.classList.remove('is-active');
                autoBtn.innerHTML = '<i class="fas fa-play"></i><span>Auto</span>';
            }
        }

        function updateExploredCounter() {
            if (exploredBadgeEl) exploredBadgeEl.textContent = `${exploredSlugs.size} of ${CATALOG.length} viewed`;
        }

        function renderStage(item) {
            if (!item) return;
            const isNT = document.body.classList.contains('nt-mode');
            cwbHost.style.setProperty('--case-accent', '#e5a94c');

            const posInFiltered = filteredItems.findIndex(x => x.slug === item.slug);
            const numLabel = String(posInFiltered >= 0 ? posInFiltered + 1 : 1).padStart(2, '0');
            const totLabel = String(filteredItems.length).padStart(2, '0');
            if (counterBigEl) counterBigEl.textContent = numLabel;
            if (counterBadge) counterBadge.textContent = `${numLabel} / ${totLabel}`;
            if (ghostNumEl) ghostNumEl.textContent = numLabel;
            if (sysTagEl) sysTagEl.textContent = `${CAT_LABELS[item.category] || 'Case Study'}`;
            if (stagePill) stagePill.innerHTML = item.badgeHtml;
            if (stageTime) stageTime.innerHTML = item.readTime;
            if (stageImg && stageImg.getAttribute('src') !== item.imgSrc) {
                stageImg.style.opacity = '0.45';
                stageImg.src = item.imgSrc;
                stageImg.alt = item.imgAlt;
                requestAnimationFrame(() => { stageImg.style.opacity = '1'; });
            }

            const heroStat = item.stats[0] || { val: 'Live', lbl: 'Production System' };
            const secStat = item.stats[1];
            if (heroStatValEl) heroStatValEl.textContent = heroStat.val;
            if (heroStatLblEl) heroStatLblEl.textContent = heroStat.lbl;
            if (outcomeMainEl) {
                outcomeMainEl.textContent = secStat ? `${secStat.val} ${secStat.lbl}` : item.outcomeLine;
            }

            if (stageTitle) stageTitle.textContent = item.title;
            if (stageDesc) stageDesc.innerHTML = highlightNarrative(isNT ? item.descNt : item.descTech);

            if (stageKpis) {
                const subStats = item.stats.slice(1, 4);
                stageKpis.innerHTML = subStats.map(st =>
                    `<div class="cwb-kpi-cell"><span class="cwb-kpi-val">${st.val}</span><span class="cwb-kpi-lbl">${st.lbl}</span></div>`
                ).join('');
            }
            if (stageTags) {
                const maxTags = 4;
                const shown = item.tags.slice(0, maxTags).map(t => `<span class="cwb-tag">${t}</span>`).join('');
                const extra = item.tags.length > maxTags ? `<span class="cwb-tag">+${item.tags.length - maxTags} more</span>` : '';
                stageTags.innerHTML = shown + extra;
            }
            if (stageActions) stageActions.innerHTML = item.actionsHtml;
        }

        function scrollRowIntoList(row) {
            if (!row || !listEl) return;
            const targetX = Math.max(0, row.offsetLeft - (listEl.clientWidth - row.offsetWidth) * 0.5);
            const jumpDist = Math.abs(targetX - listEl.scrollLeft);
            listEl.scrollTo({ left: targetX, behavior: jumpDist > 700 ? 'instant' : 'smooth' });
        }

        function renderBankTabs() {
            if (!bankTabsEl) return;
            const total = filteredItems.length;
            const totalBanks = Math.max(1, Math.ceil(total / BANK_SIZE));
            if (totalBanks <= 1) {
                bankTabsEl.innerHTML = `<span class="cwb-bank-btn is-active">01–${String(total).padStart(2, '0')}</span>`;
                return;
            }
            bankTabsEl.innerHTML = Array.from({ length: totalBanks }, (_, b) => {
                const s = String(b * BANK_SIZE + 1).padStart(2, '0');
                const e = String(Math.min(total, (b + 1) * BANK_SIZE)).padStart(2, '0');
                return `<button class="cwb-bank-btn${b === currentBank ? ' is-active' : ''}" data-bank="${b}" role="tab" aria-selected="${b === currentBank ? 'true' : 'false'}" type="button">${s}–${e}</button>`;
            }).join('');
        }

        function updateBankActiveClass() {
            if (!bankTabsEl) return;
            bankTabsEl.querySelectorAll('.cwb-bank-btn[data-bank]').forEach(btn => {
                const isAct = Number(btn.dataset.bank) === currentBank;
                btn.classList.toggle('is-active', isAct);
                btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
            });
        }

        function renderDeckRows() {
            if (!listEl) return;
            if (!filteredItems.length) {
                listEl.innerHTML = '<div class="cwb-empty-state">No case study matches your search query. Try another keyword or clear filters.</div>';
                return;
            }

            listEl.innerHTML = filteredItems.map((item, absIdx) => {
                const num = String(absIdx + 1).padStart(2, '0');
                const act = item.slug === activeSlug;
                const exp = exploredSlugs.has(item.slug);
                const mainStat = item.stats[0] || { val: 'Live', lbl: 'System' };
                return `<button class="cwb-row${act ? ' is-active' : ''}${exp ? ' is-explored' : ''}" data-slug="${item.slug}" role="option" aria-selected="${act ? 'true' : 'false'}" type="button">
                    <img class="cwb-row-thumb" src="${item.imgSrc}" alt="${item.imgAlt}" loading="lazy"/>
                    <span class="cwb-row-info">
                        <span class="cwb-row-kicker"><span>${num}</span><span class="cwb-row-stat-val">${mainStat.val}</span></span>
                        <span class="cwb-row-name">${item.shortTitle}</span>
                    </span>
                </button>`;
            }).join('');

            const actRow = listEl.querySelector('.cwb-row.is-active');
            if (actRow) scrollRowIntoList(actRow);
        }

        function selectProject(slug, keepScrollSync = true) {
            const pos = filteredItems.findIndex(x => x.slug === slug);
            const item = pos >= 0 ? filteredItems[pos] : filteredItems[0];
            if (!item) return;
            activeSlug = item.slug;
            exploredSlugs.add(activeSlug);
            updateExploredCounter();
            renderStage(item);

            const resolvedPos = pos >= 0 ? pos : 0;
            const nextBank = Math.floor(resolvedPos / BANK_SIZE);
            if (nextBank !== currentBank) {
                currentBank = nextBank;
                updateBankActiveClass();
            }
            if (listEl) {
                listEl.querySelectorAll('.cwb-row').forEach(row => {
                    const act = row.dataset.slug === activeSlug;
                    row.classList.toggle('is-active', act);
                    if (exploredSlugs.has(row.dataset.slug)) row.classList.add('is-explored');
                    row.setAttribute('aria-selected', act ? 'true' : 'false');
                    if (act && keepScrollSync) scrollRowIntoList(row);
                });
            }
        }

        function syncTrackHeight() {
            if (!projectsTrack) return;
            const per = window.innerWidth <= 768 ? 19 : 26;
            const minVh = window.innerWidth <= 768 ? 155 : 185;
            const count = Math.max(1, filteredItems.length);
            projectsTrack.style.height = `${Math.max(minVh, count * per)}vh`;
        }

        function renderDeck() {
            const q = searchQuery.trim().toLowerCase();
            filteredItems = CATALOG.filter(item =>
                (currentFilter === 'all' || item.category === currentFilter) &&
                (!q || item.searchBlob.includes(q))
            );
            syncTrackHeight();

            if (deckCountEl) {
                deckCountEl.textContent = filteredItems.length === CATALOG.length
                    ? '24 Production Systems'
                    : `Matching (${filteredItems.length})`;
            }
            if (projectsCountIndicator) {
                projectsCountIndicator.innerHTML = `Archive Loaded: <strong>${filteredItems.length}</strong> of <strong>${CATALOG.length}</strong> Case Studies`;
            }
            if (toggleProjectsBtnText) {
                toggleProjectsBtnText.textContent = `Open Standalone ${CATALOG.length}-Study Hub`;
            }
            if (toggleProjectsBtn) toggleProjectsBtn.style.display = 'inline-flex';

            if (!filteredItems.length) {
                currentBank = 0;
                renderBankTabs();
                renderDeckRows();
                if (counterBigEl) counterBigEl.textContent = '00';
                if (counterBadge) counterBadge.textContent = '00 / 00';
                if (ghostNumEl) ghostNumEl.textContent = '00';
                return;
            }

            if (!filteredItems.some(x => x.slug === activeSlug)) {
                activeSlug = filteredItems[0].slug;
            }
            const curPos = Math.max(0, filteredItems.findIndex(x => x.slug === activeSlug));
            currentBank = Math.floor(curPos / BANK_SIZE);
            renderBankTabs();
            renderDeckRows();
            selectProject(activeSlug, true);
        }

        if (bankTabsEl) {
            bankTabsEl.addEventListener('click', (e) => {
                const btn = e.target.closest('.cwb-bank-btn[data-bank]');
                if (!btn) return;
                stopAutoCycle();
                manualLockUntil = performance.now() + 2000;
                currentBank = Number(btn.dataset.bank) || 0;
                const firstIdx = currentBank * BANK_SIZE;
                const firstInBank = filteredItems[firstIdx];
                updateBankActiveClass();
                if (firstInBank) {
                    scrollTrackToIndex(firstIdx, filteredItems.length);
                    selectProject(firstInBank.slug, true);
                }
            });
        }

        function scrollTrackToIndex(idx, totalLen) {
            if (!projectsTrack || idx < 0 || !totalLen) return;
            const stickyOff = window.innerWidth <= 768 ? 62 : 72;
            const topY = window.scrollY + projectsTrack.getBoundingClientRect().top;
            const pinH = projectsPin ? projectsPin.offsetHeight : window.innerHeight;
            const scrollable = Math.max(1, projectsTrack.offsetHeight - pinH);
            const targetY = Math.max(0, topY - stickyOff + ((idx + 0.5) / totalLen) * scrollable);
            window.scrollTo({ top: targetY, behavior: 'smooth' });
        }

        function stepProject(delta) {
            if (!filteredItems.length) return;
            const cur = filteredItems.findIndex(x => x.slug === activeSlug);
            const next = (cur + delta + filteredItems.length) % filteredItems.length;
            scrollTrackToIndex(next, filteredItems.length);
            selectProject(filteredItems[next].slug, true);
        }

        function onProjectsScroll() {
            if (!projectsTrack) return;
            const stickyOff = window.innerWidth <= 768 ? 62 : 72;
            const rect = projectsTrack.getBoundingClientRect();
            const pinH = projectsPin ? projectsPin.offsetHeight : window.innerHeight;
            const scrollable = Math.max(1, projectsTrack.offsetHeight - pinH);
            const traveled = Math.max(0, Math.min(scrollable, stickyOff - rect.top));
            const frac = scrollable > 0 ? traveled / scrollable : 0;
            if (progressFill) progressFill.style.width = `${Math.max(4.16, frac * 100).toFixed(1)}%`;

            if (performance.now() < manualLockUntil || searchQuery.trim() || !filteredItems.length) return;

            const idx = Math.min(filteredItems.length - 1, Math.floor(frac * filteredItems.length));
            if (idx !== lastScrollChapterIdx) {
                lastScrollChapterIdx = idx;
                const targetSlug = filteredItems[idx]?.slug;
                if (targetSlug && targetSlug !== activeSlug) {
                    selectProject(targetSlug, true);
                }
            }
        }

        if (listEl) {
            listEl.addEventListener('click', (e) => {
                const row = e.target.closest('.cwb-row');
                if (!row) return;
                stopAutoCycle();
                manualLockUntil = performance.now() + 1800;
                const slug = row.dataset.slug;
                const idx = filteredItems.findIndex(x => x.slug === slug);
                scrollTrackToIndex(idx, filteredItems.length);
                selectProject(slug, true);
            });
        }

        if (prevBtn) prevBtn.addEventListener('click', () => {
            stopAutoCycle();
            manualLockUntil = performance.now() + 2600;
            stepProject(-1);
        });
        if (nextBtn) nextBtn.addEventListener('click', () => {
            stopAutoCycle();
            manualLockUntil = performance.now() + 2600;
            stepProject(1);
        });

        if (autoBtn) {
            autoBtn.addEventListener('click', () => {
                if (autoTimer) {
                    stopAutoCycle();
                } else {
                    manualLockUntil = performance.now() + 999999;
                    autoBtn.classList.add('is-active');
                    autoBtn.innerHTML = '<i class="fas fa-pause"></i><span>Pause</span>';
                    autoTimer = setInterval(() => stepProject(1), 3600);
                }
            });
        }

        if (searchEl) {
            searchEl.addEventListener('input', () => {
                stopAutoCycle();
                manualLockUntil = performance.now() + 2600;
                searchQuery = searchEl.value || '';
                renderDeck();
            });
        }

        cwbHost.addEventListener('keydown', (e) => {
            if (e.target === searchEl) return;
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault();
                stopAutoCycle();
                manualLockUntil = performance.now() + 2600;
                stepProject(1);
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                stopAutoCycle();
                manualLockUntil = performance.now() + 2600;
                stepProject(-1);
            }
        });

        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const filter = btn.getAttribute('data-filter');
                if (filter === currentFilter) return;
                stopAutoCycle();
                manualLockUntil = performance.now() + 2000;
                lastScrollChapterIdx = -1;
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = filter;
                renderDeck();
            });
        });

        let projScrollTick = false;
        window.addEventListener('scroll', () => {
            if (!projScrollTick) {
                requestAnimationFrame(() => { onProjectsScroll(); projScrollTick = false; });
                projScrollTick = true;
            }
        }, { passive: true });
        window.addEventListener('resize', () => {
            syncTrackHeight();
            onProjectsScroll();
        });

        // Re-render copy if visitor switches Technical <-> Plain English mode
        new MutationObserver(() => {
            const cur = filteredItems.find(x => x.slug === activeSlug);
            if (cur) renderStage(cur);
        }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

        projectsSec.classList.add('is-workbench-ready');
        renderDeck();
        onProjectsScroll();
    }

    // ─── Ranbval Sticky Scroll & Interactive Lab Switchboard ────
    const prodSection = document.getElementById('products');
    const prodTrack = document.getElementById('productsTrack');
    const prodPin = document.getElementById('productsPin');
    const prodSwitch = document.getElementById('prodSwitchboard');
    const prodRail = document.getElementById('prodRail');
    const prodCards = [...document.querySelectorAll('#prodArchiveGrid .product-showcase-card')];
    if (prodSection && prodSwitch && prodRail && prodCards.length) {
        const PROD_DATA = prodCards.map((c, idx) => {
            const metricsRaw = (c.dataset.prodMetrics || '').split('||').filter(Boolean);
            const metrics = metricsRaw.map(m => {
                const [val, lbl] = m.split('|');
                return { val: val || '', lbl: lbl || '' };
            });
            return {
                num: String(idx + 1).padStart(2, '0'),
                slug: c.dataset.prodSlug || `prod-${idx + 1}`,
                short: c.dataset.prodShort || 'Product',
                domain: c.dataset.prodDomain || 'ranbval.com',
                url: c.dataset.prodUrl || 'https://ranbval.com',
                status: c.dataset.prodStatus || 'building',
                badge: c.dataset.prodBadge || 'In Build',
                stat: c.dataset.prodStat || 'In Build',
                imgSrc: c.dataset.prodImg || '',
                title: (c.querySelector('.prod-title')?.textContent || '').trim(),
                tagline: (c.querySelector('.prod-tagline')?.textContent || '').trim(),
                descTechHtml: c.querySelector('.prod-desc.tech-only')?.innerHTML || '',
                descNtHtml: c.querySelector('.prod-desc.nt-only')?.innerHTML || '',
                capsHtml: c.querySelector('.prod-features-list')?.innerHTML || '',
                pkgsHtml: c.querySelector('.prod-packages-strip')?.innerHTML || '',
                actionsHtml: c.querySelector('.prod-card-footer')?.innerHTML || '',
                metrics
            };
        });

        const PROD_SANDBOXES = {
            'ranbval-secret': {
                label: 'Secret SDK & Auth Runner',
                actionLabel: 'Simulate Auth Verify',
                tabs: [
                    {
                        id: 'python',
                        label: 'Python SDK (v4.4.0)',
                        cmd: 'pip install ranbval-sdk',
                        hint: '31.5K+ PyPI downloads · repository-bound token',
                        states: [
                            { stage: 'Ready · SDK Configured', rows: [['Package', 'ranbval-sdk v4.4.0 (PyPI)', 'is-accent'], ['Auth Mode', 'Repository-bound cryptographically signed token', ''], ['.env Leakage Risk', 'Eliminated (Zero plaintext storage)', 'is-ok']], note: 'Run verification to trace a zero-downtime request handshake.' },
                            { stage: 'Verified · Live Cutover', rows: [['Token Handshake', 'Signature valid · repository scope matched', 'is-ok'], ['Switchover Window', 'Zero application downtime cutover', 'is-accent'], ['Telemetry Audit', 'Centralized issuance log recorded', 'is-ok']], note: 'API requests authenticate cleanly against secret.ranbval.com without local .env secrets.' }
                        ]
                    },
                    {
                        id: 'node',
                        label: 'Node.js SDK (v0.15.0)',
                        cmd: 'npm i ranbval-sdk',
                        hint: '2.0K+ npm downloads · real-time request signing',
                        states: [
                            { stage: 'Ready · Runtime Client', rows: [['Package', 'ranbval-sdk v0.15.0 (npm)', 'is-accent'], ['Key Binding', 'Single root *.ranbval.com isolation', ''], ['Cutover Mode', 'In-flight request verification', 'is-ok']], note: 'Click Simulate Auth Verify to run a Node.js middleware check.' },
                            { stage: 'Verified · Middleware Active', rows: [['Request Auth', 'Cryptographic signature verified', 'is-ok'], ['Plaintext Secrets', '0 leaked credentials in build artifact', 'is-ok'], ['Telemetry', 'Live dashboard event streamed', 'is-accent']], note: 'Node.js service swapped credentials cleanly with zero restarts.' }
                        ]
                    }
                ]
            },
            'ranbval-health': {
                label: 'Zero-Knowledge Vault Simulator',
                actionLabel: 'Toggle Scoped Access',
                tabs: [
                    {
                        id: 'vault',
                        label: 'Patient Vault',
                        cmd: 'vault.grantScope({ role: "attending_md", oneClick: true })',
                        hint: 'Patient-owned end-to-end encrypted records',
                        states: [
                            { stage: 'Vault Sealed · Zero-Knowledge', rows: [['Encryption Scope', 'Patient-controlled E2E ciphertext', 'is-accent'], ['AI Synthesis', 'Standby — clean visit summary ready', ''], ['Emergency Gateway', 'Revocable 1-click access card', 'is-ok']], note: 'Click Toggle Scoped Access to preview the doctor handoff state.' },
                            { stage: 'Scoped Visit Active', rows: [['Doctor View', 'Synthesized visit bullets unlocked', 'is-ok'], ['Medication Guard', 'Rx drug interaction alerts active', 'is-accent'], ['Server Exposure', 'Zero-knowledge custody preserved', 'is-ok']], note: 'Clinicians read structured visit history without exposing raw vault keys.' }
                        ]
                    },
                    {
                        id: 'alerts',
                        label: 'Rx & Emergency Guard',
                        cmd: 'health.checkInteractions({ profile: "emergency", alerts: true })',
                        hint: 'Proactive symptom analysis & medication guard',
                        states: [
                            { stage: 'Monitoring Medications', rows: [['Schedule Engine', 'Proactive dose & interaction check', 'is-accent'], ['Emergency Card', 'Clean medical summary standby', ''], ['Privacy Model', 'Isolated patient vault encryption', 'is-ok']], note: 'Click Toggle Scoped Access to trigger an emergency profile share preview.' },
                            { stage: 'Emergency Snapshot Ready', rows: [['Interaction Check', 'Drug compatibility screen completed', 'is-ok'], ['Visit Notes', 'AI-synthesized clinical highlights shared', 'is-accent'], ['Audit State', 'Patient consent stamp attached', 'is-ok']], note: 'Emergency responders receive critical medication alerts and history in one click.' }
                        ]
                    }
                ]
            },
            'ranbval-social': {
                label: 'Companion & Guard Console',
                actionLabel: 'Run Shield Simulation',
                tabs: [
                    {
                        id: 'guard',
                        label: 'Anti-Harassment Shield',
                        cmd: 'shield.inspectStream({ leakGuard: true, detection: "autonomous" })',
                        hint: 'Autonomous anti-blackmail & zero-leak sharing guard',
                        states: [
                            { stage: 'Vault & Feed Armed', rows: [['Media Custody', 'Zero-leak encrypted vault active', 'is-accent'], ['Abuse Shield', 'Autonomous blackmail & harassment detector', 'is-ok'], ['Transport', 'Real-time WebSocket stream', '']], note: 'Click Run Shield Simulation to test automated media protection.' },
                            { stage: 'Protection Enforced', rows: [['Detection Engine', 'Flagged coercion pattern isolated before delivery', 'is-ok'], ['Media Vault', 'Zero-trace sharing token enforced', 'is-accent'], ['Feed Sync', 'Relationship graph updated safely', 'is-ok']], note: 'Protected memories stay encrypted inside the user vault with zero public leakage.' }
                        ]
                    },
                    {
                        id: 'voice',
                        label: 'Voice AI & Personas',
                        cmd: 'companion.dispatch({ personas: "multi", voiceCall: true })',
                        hint: 'Multi-persona AI companions & autonomous voice calls',
                        states: [
                            { stage: 'Companion Router Ready', rows: [['Personas', 'Multi-persona agent suite loaded', 'is-accent'], ['Voice Interface', 'Autonomous call handler standing by', ''], ['Group Games', 'Agent-coordinated lobby active', 'is-ok']], note: 'Click Run Shield Simulation to test persona & voice dispatch.' },
                            { stage: 'Session Connected', rows: [['Voice Assistant', 'Real-time companion call active', 'is-ok'], ['Privacy Isolation', 'Scoped under *.ranbval.com root auth', 'is-accent'], ['Feed Latency', 'WebSocket state synchronized', 'is-ok']], note: 'Users converse with AI companions or play co-op group games in one private hub.' }
                        ]
                    }
                ]
            },
            'ranbval-discovery': {
                label: 'Citation & Claim Audit Lab',
                actionLabel: 'Run Claim Audit',
                tabs: [
                    {
                        id: 'citation',
                        label: 'Citation Graph',
                        cmd: 'discovery.mapCitations({ depth: "cross-domain", audit: true })',
                        hint: 'Autonomous paper reading & citation tree mapping',
                        states: [
                            { stage: 'Graph Index Loaded', rows: [['Corpus Pipeline', 'Autonomous academic paper reader', 'is-accent'], ['Vector Search', 'High-dimensional semantic index ready', ''], ['Contradiction Check', 'Awaiting claim audit run', '']], note: 'Click Run Claim Audit to pinpoint conflicting empirical findings.' },
                            { stage: 'Empirical Conflicts Mapped', rows: [['Citation Tree', 'Interdisciplinary citation paths linked', 'is-ok'], ['Claim Audit', 'Empirical contradiction isolated across studies', 'is-accent'], ['Research Gap', 'Novelty frontier candidate surfaced', 'is-ok']], note: 'Synthesizes dense scientific studies into clear contradictions and open questions.' }
                        ]
                    },
                    {
                        id: 'gaps',
                        label: 'Novelty Radar',
                        cmd: 'discovery.detectGaps({ mode: "interdisciplinary" })',
                        hint: 'Surface unanswered questions across fields',
                        states: [
                            { stage: 'Novelty Radar Scanning', rows: [['Synthesis Engine', 'Multi-paper claim extractor active', 'is-accent'], ['Bridge Mode', 'Cross-discipline vector comparison', ''], ['Verification', 'Source citations attached per finding', 'is-ok']], note: 'Click Run Claim Audit to finalize breakthrough synthesis output.' },
                            { stage: 'Synthesis Complete', rows: [['Breakthrough Summary', 'Plain-language findings generated', 'is-ok'], ['Gap Candidate', 'Under-explored hypothesis ranked #1', 'is-accent'], ['Traceability', 'Every summary line linked to source paper', 'is-ok']], note: 'Accelerates literature reviews by mapping gaps rather than just summarizing abstracts.' }
                        ]
                    }
                ]
            },
            'ranbval-conversations': {
                label: 'Unified Thread Memory Lab',
                actionLabel: 'Retrieve Client Context',
                tabs: [
                    {
                        id: 'recall',
                        label: '<100ms Vector Recall',
                        cmd: 'memory.recall({ channels: ["whatsapp", "email", "social"], latencyBudgetMs: 100 })',
                        hint: 'Persistent cross-channel memory under private LLM execution',
                        states: [
                            { stage: 'Unified Context Standby', rows: [['Target Latency', '<100ms semantic thread recall', 'is-accent'], ['Channels Synced', 'WhatsApp · Email · Social · Meetings', ''], ['LLM Boundary', 'Zero-retention isolated pipeline', 'is-ok']], note: 'Click Retrieve Client Context to trace omnichannel thread recall.' },
                            { stage: 'Context Resolved (<100ms)', rows: [['Recall Speed', '<100ms vector match across 1 unified client layer', 'is-ok'], ['Action Sync', 'Meeting follow-ups extracted & queued', 'is-accent'], ['Data Retention', 'Zero model-training retention guaranteed', 'is-ok']], note: 'Every conversation across email, WhatsApp, and meetings stays searchable in one private layer.' }
                        ]
                    },
                    {
                        id: 'meetings',
                        label: 'Encrypted Audio & Actions',
                        cmd: 'conversations.syncActions({ transcript: "encrypted", retention: "zero" })',
                        hint: 'Encrypted transcription & automated action-item delegation',
                        states: [
                            { stage: 'Transcript Engine Ready', rows: [['Audio Stream', 'Encrypted transcription pipeline ready', 'is-accent'], ['Task Parser', 'Action-item delegator armed', ''], ['Isolation', 'Private LLM runtime enforced', 'is-ok']], note: 'Click Retrieve Client Context to generate synced follow-up tasks.' },
                            { stage: 'Action Items Delegated', rows: [['Transcript State', 'Speaker turns indexed into long-term memory', 'is-ok'], ['Auto Sync', 'Follow-up tasks committed to client thread', 'is-accent'], ['Retention Check', 'Zero third-party log persistence', 'is-ok']], note: 'Ensures zero client requests or deal commitments fall through the cracks.' }
                        ]
                    }
                ]
            },
            'ranbval-resume': {
                label: 'Candidate AI Twin Console',
                actionLabel: 'Query Verified Proof',
                tabs: [
                    {
                        id: 'proofs',
                        label: 'Signed Credentials',
                        cmd: 'resume.verifyProofs({ sources: ["pypi", "npm", "ranbval-root"] })',
                        hint: 'Cryptographically authenticated achievements vs static PDFs',
                        states: [
                            { stage: 'Proof Registry Ready', rows: [['Live Package Proof', 'PyPI 31.5K+ & npm 2.0K+ DLs linked', 'is-accent'], ['Root Architecture', '*.ranbval.com zero-trust core', ''], ['AI Candidate Twin', 'Recruiter Q&A ready', 'is-ok']], note: 'Click Query Verified Proof to test an interactive recruiter verification query.' },
                            { stage: 'Credentials Verified', rows: [['Signed Log Match', 'Public package telemetry & architecture verified', 'is-ok'], ['ATS Role Export', 'Tailored role brief compiled cleanly', 'is-accent'], ['Recruiter Q&A', 'Interactive twin linked directly to deliverables', 'is-ok']], note: 'Replaces unverified bullet claims with inspectable implementations and telemetry.' }
                        ]
                    },
                    {
                        id: 'twin',
                        label: 'Recruiter AI Dialogue',
                        cmd: 'twin.ask("Which zero-trust & AI systems shipped to production?")',
                        hint: 'Direct dialogue with the portfolio & implementation archive',
                        states: [
                            { stage: 'Twin Index Online', rows: [['Dialogue Engine', 'Portfolio & codebase archive mounted', 'is-accent'], ['Verification Mode', 'Signed engineering proofs enabled', 'is-ok'], ['Export Format', 'Role-tailored recruiter summary ready', '']], note: 'Click Query Verified Proof to run the sample technical recruiter query.' },
                            { stage: 'Response Grounded', rows: [['Twin Answer', 'References Ranbval Secret (live), 24 client architectures', 'is-ok'], ['Proof Check', 'Live PyPI/npm metrics & case studies linked', 'is-accent'], ['Role Fit Export', 'Targeted technical packet generated', 'is-ok']], note: 'Hiring teams inspect proof of results directly instead of guessing from a static CV.' }
                        ]
                    }
                ]
            }
        };

        const counterBigEl = document.getElementById('prodCounterBig');
        const counterBadge = document.getElementById('prodCounterBadge');
        const exploredBadge = document.getElementById('prodExploredBadge');
        const stageImg = document.getElementById('prodStageImg');
        const stageFrame = prodSwitch.querySelector('.psb-stage-frame');
        const stageStatus = document.getElementById('prodStageStatus');
        const ghostNum = document.getElementById('prodGhostNum');
        const domainLink = document.getElementById('prodDomainLink');
        const statusTag = document.getElementById('prodStatusTag');
        const titleEl = document.getElementById('prodTitle');
        const taglineEl = document.getElementById('prodTagline');
        const descEl = document.getElementById('prodDesc');
        const metricsEl = document.getElementById('prodMetrics');
        const capsEl = document.getElementById('prodCaps');
        const pkgsEl = document.getElementById('prodPackages');
        const actionsEl = document.getElementById('prodActions');
        const prevBtn = document.getElementById('prodPrevBtn');
        const nextBtn = document.getElementById('prodNextBtn');
        const autoBtn = document.getElementById('prodAutoBtn');
        const progressFill = document.getElementById('prodProgressFill');
        const modeStudioBtn = document.getElementById('prodModeStudioBtn');
        const modeSandboxBtn = document.getElementById('prodModeSandboxBtn');
        const stageLabTrigger = document.getElementById('prodStageLabTrigger');
        const sandboxEl = document.getElementById('prodSandbox');

        let activeProdIdx = 0;
        let lastScrollProdIdx = -1;
        let manualLockUntil = 0;
        let autoTimer = null;
        let stageMode = 'studio';
        const exploredProds = new Set([0]);
        const sandboxTabState = {};
        const sandboxStepState = {};

        function updateProdExplored() {
            if (exploredBadge) exploredBadge.textContent = `${exploredProds.size} of ${PROD_DATA.length} explored`;
        }

        function stopProdAuto() {
            if (autoTimer) {
                clearInterval(autoTimer);
                autoTimer = null;
            }
            if (autoBtn) {
                autoBtn.classList.remove('is-active');
                autoBtn.innerHTML = '<i class="fas fa-play"></i><span>Auto</span>';
            }
        }

        function syncProdTrackHeight() {
            if (!prodTrack) return;
            if (window.innerWidth > 720 && window.innerWidth <= 1060) {
                prodTrack.style.height = 'auto';
                return;
            }
            const perItemVh = window.innerWidth <= 720 ? 34 : 42;
            prodTrack.style.height = `${Math.max(180, PROD_DATA.length * perItemVh)}vh`;
        }

        function scrollProdTrackToIndex(idx) {
            if (!prodTrack || idx < 0 || !PROD_DATA.length) return;
            if (window.innerWidth > 720 && window.innerWidth <= 1060) return;
            const stickyOff = window.innerWidth <= 720 ? 62 : 72;
            const topY = window.scrollY + prodTrack.getBoundingClientRect().top;
            const pinH = prodPin ? prodPin.offsetHeight : window.innerHeight;
            const scrollable = Math.max(1, prodTrack.offsetHeight - pinH);
            const targetY = Math.max(0, topY - stickyOff + ((idx + 0.5) / PROD_DATA.length) * scrollable);
            window.scrollTo({ top: targetY, behavior: 'smooth' });
        }

        function renderSandbox() {
            if (!sandboxEl) return;
            const p = PROD_DATA[activeProdIdx];
            const cfg = p ? PROD_SANDBOXES[p.slug] : null;
            if (!p || !cfg) return;

            const activeTabId = sandboxTabState[p.slug] || cfg.tabs[0].id;
            const tab = cfg.tabs.find(t => t.id === activeTabId) || cfg.tabs[0];
            const stepKey = `${p.slug}:${tab.id}`;
            const stateIdx = (sandboxStepState[stepKey] || 0) % tab.states.length;
            const state = tab.states[stateIdx];

            sandboxEl.innerHTML = `
                <div class="sbx-head">
                    <span class="sbx-head-title"><i class="fas fa-terminal"></i> ${cfg.label} · ${p.short}</span>
                    <button class="sbx-close-btn" type="button"><i class="fas fa-cube"></i> Studio View</button>
                </div>
                <div class="sbx-tabs" role="tablist">
                    ${cfg.tabs.map(t => `<button class="sbx-tab${t.id === tab.id ? ' is-active' : ''}" data-sbx-tab="${t.id}" type="button">${t.label}</button>`).join('')}
                </div>
                <div class="sbx-cmd-row">
                    <span class="sbx-cmd-text"><em>$</em>${tab.cmd}</span>
                    <button class="sbx-copy-btn" data-copy-cmd="${tab.cmd.replace(/"/g, '&quot;')}" type="button">Copy</button>
                </div>
                <div class="sbx-run-row">
                    <button class="sbx-run-btn" id="sbxRunBtn" type="button"><i class="fas fa-play"></i> ${cfg.actionLabel}</button>
                    <span class="sbx-chip-hint">${state.stage} · ${tab.hint}</span>
                </div>
                <div class="sbx-console">
                    ${state.rows.map(([k, v, cls]) => `<div class="sbx-kv"><span>${k}</span><strong class="${cls || ''}">${v}</strong></div>`).join('')}
                    <div class="sbx-summary-text">${state.note}</div>
                </div>
            `;
        }

        function setStageMode(nextMode) {
            stageMode = nextMode === 'sandbox' ? 'sandbox' : 'studio';
            const isSandbox = stageMode === 'sandbox';
            prodSwitch.classList.toggle('is-sandbox-mode', isSandbox);
            if (sandboxEl) sandboxEl.hidden = !isSandbox;
            if (modeStudioBtn) {
                modeStudioBtn.classList.toggle('is-active', !isSandbox);
                modeStudioBtn.setAttribute('aria-pressed', !isSandbox ? 'true' : 'false');
            }
            if (modeSandboxBtn) {
                modeSandboxBtn.classList.toggle('is-active', isSandbox);
                modeSandboxBtn.setAttribute('aria-pressed', isSandbox ? 'true' : 'false');
            }
            if (isSandbox) renderSandbox();
        }

        if (stageFrame) {
            stageFrame.addEventListener('pointermove', (e) => {
                const r = stageFrame.getBoundingClientRect();
                const px = e.clientX - r.left;
                const py = e.clientY - r.top;
                stageFrame.style.setProperty('--vx', `${px.toFixed(1)}px`);
                stageFrame.style.setProperty('--vy', `${py.toFixed(1)}px`);
                const rx = ((px / Math.max(1, r.width)) - 0.5) * 4.5;
                const ry = (0.5 - (py / Math.max(1, r.height))) * 4.5;
                stageFrame.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
                stageFrame.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
            });
            stageFrame.addEventListener('pointerleave', () => {
                stageFrame.style.setProperty('--rx', '0deg');
                stageFrame.style.setProperty('--ry', '0deg');
            });
        }

        function renderProdRail() {
            prodRail.innerHTML = PROD_DATA.map((p, i) => {
                const act = i === activeProdIdx;
                const dot = p.status === 'live' ? '<span class="pulsing-dot"></span> ' : '';
                return `<button class="psb-rail-item${act ? ' is-active' : ''}${exploredProds.has(i) ? ' is-visited' : ''}" data-pidx="${i}" role="tab" aria-selected="${act ? 'true' : 'false'}" type="button">
                    <span class="psb-rail-top">
                        <span class="psb-rail-num">${p.num}</span>
                        <span class="psb-rail-badge status-${p.status}">${dot}${p.stat}</span>
                    </span>
                    <span class="psb-rail-name">${p.title}</span>
                    <span class="psb-rail-sub">${p.domain}</span>
                </button>`;
            }).join('');
        }

        function renderProduct(idx) {
            activeProdIdx = (idx + PROD_DATA.length) % PROD_DATA.length;
            exploredProds.add(activeProdIdx);
            const p = PROD_DATA[activeProdIdx];
            const isNT = document.body.classList.contains('nt-mode');

            if (stageImg && stageImg.getAttribute('src') !== p.imgSrc) {
                stageImg.style.opacity = '0.45';
                stageImg.src = p.imgSrc;
                stageImg.alt = `${p.title} Studio Architecture Render`;
                requestAnimationFrame(() => { stageImg.style.opacity = '1'; });
            }
            if (counterBigEl) counterBigEl.textContent = p.num;
            if (ghostNum) ghostNum.textContent = p.num;
            if (counterBadge) counterBadge.textContent = `${p.num} / 0${PROD_DATA.length}`;
            updateProdExplored();

            if (stageStatus) {
                const dot = p.status === 'live' ? '<span class="pulsing-dot"></span> ' : '';
                stageStatus.innerHTML = `${dot}${p.badge.toUpperCase()} · ${p.domain.toUpperCase()}`;
            }
            if (domainLink) {
                domainLink.href = p.url;
                domainLink.innerHTML = `<i class="fas fa-link"></i> <span>${p.domain}</span> <i class="fas fa-arrow-up-right-from-square"></i>`;
            }
            if (statusTag) {
                statusTag.textContent = p.status === 'live' ? 'Live Infrastructure' : (p.status === 'building' ? 'Active Engineering' : 'Architecture Blueprint');
            }
            if (titleEl) titleEl.textContent = p.title;
            if (taglineEl) taglineEl.textContent = p.tagline;
            if (descEl) descEl.innerHTML = isNT ? p.descNtHtml : p.descTechHtml;
            if (metricsEl) {
                metricsEl.innerHTML = p.metrics.map(m =>
                    `<div class="psb-metric-cell"><strong>${m.val}</strong><span>${m.lbl}</span></div>`
                ).join('');
            }
            if (capsEl) capsEl.innerHTML = p.capsHtml;
            if (pkgsEl) pkgsEl.innerHTML = p.pkgsHtml;
            if (actionsEl) actionsEl.innerHTML = p.actionsHtml;

            const activeBtn = prodRail.querySelectorAll('.psb-rail-item');
            activeBtn.forEach((btn, i) => {
                const act = i === activeProdIdx;
                btn.classList.toggle('is-active', act);
                btn.classList.toggle('is-visited', exploredProds.has(i));
                btn.setAttribute('aria-selected', act ? 'true' : 'false');
            });

            if (stageMode === 'sandbox') renderSandbox();
        }

        function stepProduct(delta) {
            const next = (activeProdIdx + delta + PROD_DATA.length) % PROD_DATA.length;
            scrollProdTrackToIndex(next);
            renderProduct(next);
        }

        function onProductsScroll() {
            if (!prodTrack) return;
            const stickyOff = window.innerWidth <= 720 ? 62 : (window.innerWidth <= 1060 ? 66 : 72);
            const rect = prodTrack.getBoundingClientRect();
            const pinH = prodPin ? prodPin.offsetHeight : window.innerHeight;
            const scrollable = Math.max(1, prodTrack.offsetHeight - pinH);
            const traveled = Math.max(0, Math.min(scrollable, stickyOff - rect.top));
            const frac = scrollable > 0 ? traveled / scrollable : 0;
            if (progressFill) progressFill.style.width = `${Math.max(16.7, frac * 100).toFixed(1)}%`;

            if (performance.now() < manualLockUntil) return;
            const idx = Math.min(PROD_DATA.length - 1, Math.floor(frac * PROD_DATA.length));
            if (idx !== lastScrollProdIdx) {
                lastScrollProdIdx = idx;
                if (idx !== activeProdIdx) renderProduct(idx);
            }
        }

        prodRail.addEventListener('click', (e) => {
            const btn = e.target.closest('.psb-rail-item[data-pidx]');
            if (!btn) return;
            stopProdAuto();
            manualLockUntil = performance.now() + 1800;
            const nextIdx = Number(btn.dataset.pidx) || 0;
            scrollProdTrackToIndex(nextIdx);
            renderProduct(nextIdx);
        });

        if (prevBtn) prevBtn.addEventListener('click', () => {
            stopProdAuto();
            manualLockUntil = performance.now() + 2400;
            stepProduct(-1);
        });
        if (nextBtn) nextBtn.addEventListener('click', () => {
            stopProdAuto();
            manualLockUntil = performance.now() + 2400;
            stepProduct(1);
        });
        if (autoBtn) autoBtn.addEventListener('click', () => {
            if (autoTimer) {
                stopProdAuto();
            } else {
                manualLockUntil = performance.now() + 999999;
                autoBtn.classList.add('is-active');
                autoBtn.innerHTML = '<i class="fas fa-pause"></i><span>Pause</span>';
                autoTimer = setInterval(() => stepProduct(1), 3600);
            }
        });
        if (modeStudioBtn) modeStudioBtn.addEventListener('click', () => {
            manualLockUntil = performance.now() + 2000;
            setStageMode('studio');
        });
        if (modeSandboxBtn) modeSandboxBtn.addEventListener('click', () => {
            stopProdAuto();
            manualLockUntil = performance.now() + 2400;
            setStageMode('sandbox');
        });
        if (stageLabTrigger) stageLabTrigger.addEventListener('click', () => {
            stopProdAuto();
            manualLockUntil = performance.now() + 2400;
            setStageMode('sandbox');
        });

        if (sandboxEl) {
            sandboxEl.addEventListener('click', (e) => {
                manualLockUntil = performance.now() + 2600;
                const p = PROD_DATA[activeProdIdx];
                if (!p) return;
                const cfg = PROD_SANDBOXES[p.slug];
                if (e.target.closest('.sbx-close-btn')) {
                    setStageMode('studio');
                    return;
                }
                const tabBtn = e.target.closest('.sbx-tab[data-sbx-tab]');
                if (tabBtn) {
                    sandboxTabState[p.slug] = tabBtn.dataset.sbxTab;
                    renderSandbox();
                    return;
                }
                if (e.target.closest('#sbxRunBtn') && cfg) {
                    const activeTabId = sandboxTabState[p.slug] || cfg.tabs[0].id;
                    const key = `${p.slug}:${activeTabId}`;
                    sandboxStepState[key] = ((sandboxStepState[key] || 0) + 1) % 2;
                    renderSandbox();
                    return;
                }
                const copyBtn = e.target.closest('.sbx-copy-btn[data-copy-cmd]');
                if (copyBtn) {
                    const txt = copyBtn.dataset.copyCmd || '';
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(txt).catch(() => {});
                    }
                    copyBtn.textContent = 'Copied';
                    setTimeout(() => { if (copyBtn.isConnected) copyBtn.textContent = 'Copy'; }, 1200);
                }
            });
        }

        prodSwitch.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                e.preventDefault();
                stopProdAuto();
                manualLockUntil = performance.now() + 2400;
                stepProduct(1);
            } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                e.preventDefault();
                stopProdAuto();
                manualLockUntil = performance.now() + 2400;
                stepProduct(-1);
            }
        });

        let prodScrollTick = false;
        window.addEventListener('scroll', () => {
            if (!prodScrollTick) {
                requestAnimationFrame(() => { onProductsScroll(); prodScrollTick = false; });
                prodScrollTick = true;
            }
        }, { passive: true });
        window.addEventListener('resize', () => {
            syncProdTrackHeight();
            onProductsScroll();
        });

        new MutationObserver(() => {
            const cur = PROD_DATA[activeProdIdx];
            if (cur && descEl) {
                const isNT = document.body.classList.contains('nt-mode');
                descEl.innerHTML = isNT ? cur.descNtHtml : cur.descTechHtml;
            }
        }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

        prodSection.classList.add('is-switchboard-ready');
        syncProdTrackHeight();
        renderProdRail();
        renderProduct(0);
        onProductsScroll();
    }

    // ─── Domains of Expertise: Pointer-Lit Bento + Physics Constellation + View-Transition Drawer ───
    const fldSection = document.getElementById('fields');
    const fldShowcase = document.getElementById('fieldsShowcase');
    const fldBentoGrid = document.getElementById('fldBentoGrid');
    const fldPhysicsStage = document.getElementById('fldPhysicsStage');
    const fldPhysicsCanvas = document.getElementById('fldPhysicsCanvas');
    const fldPhysicsCtx = fldPhysicsCanvas ? fldPhysicsCanvas.getContext('2d') : null;
    const fldPhysicsHud = document.getElementById('fldPhysicsHud');
    const fldAllPulseBtn = document.getElementById('fldAllPulseBtn');
    const fldResetPhysicsBtn = document.getElementById('fldResetPhysicsBtn');
    const fldSearchInput = document.getElementById('fldSearchInput');
    const fldFilterBtns = [...document.querySelectorAll('#fldFilterBar .project-filter-btn[data-fcat]')];
    const fldModeBentoBtn = document.getElementById('fldModeBentoBtn');
    const fldModeGraphBtn = document.getElementById('fldModeGraphBtn');
    const fldSynergyStatus = document.getElementById('fldSynergyStatus');
    const fldExploredBadge = document.getElementById('fldExploredBadge');

    const fldDrawerBackdrop = document.getElementById('fldDrawerBackdrop');
    const fldDrawerPanel = document.getElementById('fldDrawerPanel');
    const fldDrawerClose = document.getElementById('fldDrawerClose');
    const fldCounterBadge = document.getElementById('fldCounterBadge');
    const fldPrevBtn = document.getElementById('fldPrevBtn');
    const fldNextBtn = document.getElementById('fldNextBtn');
    const fldStageBgImg = document.getElementById('fldStageBgImg');
    const fldCanvasFrame = document.getElementById('fldCanvasFrame');
    const fldCanvas = document.getElementById('fldGraphCanvas');
    const fldCanvasCtx = fldCanvas ? fldCanvas.getContext('2d') : null;
    const fldCanvasStatus = document.getElementById('fldCanvasStatus');
    const fldGhostNum = document.getElementById('fldGhostNum');
    const fldCanvasHud = document.getElementById('fldCanvasHud');
    const fldPulseBtn = document.getElementById('fldPulseBtn');
    const fldStageIcon = document.getElementById('fldStageIcon');
    const fldStageBadge = document.getElementById('fldStageBadge');
    const fldStageRole = document.getElementById('fldStageRole');
    const fldTitle = document.getElementById('fldTitle');
    const fldProofStat = document.getElementById('fldProofStat');
    const fldProofSub = document.getElementById('fldProofSub');
    const fldDesc = document.getElementById('fldDesc');
    const fldComps = document.getElementById('fldComps');
    const fldProbe = document.getElementById('fldProbe');
    const fldLinks = document.getElementById('fldLinks');

    const fldCards = [...document.querySelectorAll('#fieldsArchiveGrid .field-card')];
    if (fldSection && fldShowcase && fldBentoGrid && fldCards.length) {
        const FIELD_DATA = fldCards.map((c, idx) => {
            const linksRaw = (c.dataset.fldLinks || '').split('||').filter(Boolean);
            const links = linksRaw.map(pair => {
                const [label, url] = pair.split('|');
                const cleanUrl = url || '#';
                const thumb = cleanUrl.includes('index.html') ? cleanUrl.replace('index.html', 'images/banner-hero.jpg') : '';
                return { label: label || '', url: cleanUrl, thumb };
            });
            const comps = [...c.querySelectorAll('.field-competencies span')].map(s => s.textContent.trim()).filter(Boolean);
            const title = (c.querySelector('.field-title')?.textContent || '').trim();
            const role = (c.querySelector('.field-role')?.textContent || '').trim();
            const badge = (c.querySelector('.field-badge')?.textContent || '').trim();
            const descTech = (c.querySelector('.field-desc.tech-only')?.textContent || '').trim();
            const descNt = (c.querySelector('.field-desc.nt-only')?.textContent || '').trim();
            return {
                origIdx: idx,
                num: String(idx + 1).padStart(2, '0'),
                cat: c.dataset.fldCat || 'systems',
                icon: c.dataset.fldIcon || 'fa-layer-group',
                short: c.dataset.fldShort || title,
                tags: c.dataset.fldTags || badge,
                proofStat: c.dataset.fldProofStat || badge,
                proofSub: c.dataset.fldProofSub || role,
                title,
                role,
                badge,
                descTech,
                descNt,
                comps,
                links,
                searchBlob: `${title} ${role} ${badge} ${c.dataset.fldTags || ''} ${descTech} ${comps.join(' ')}`.toLowerCase()
            };
        });

        const SYNERGY_MAP = {
            0: [2, 4, 10],
            1: [3, 7, 9],
            2: [0, 4, 8],
            3: [1, 6, 7, 9],
            4: [0, 2, 5],
            5: [4, 7, 10],
            6: [3, 4, 10],
            7: [1, 3, 5, 8, 9],
            8: [2, 7, 11],
            9: [1, 3, 7, 10, 11],
            10: [0, 5, 6, 9, 11],
            11: [8, 9, 10]
        };
        const HERO_INDICES = new Set([0, 3, 7, 10]);

        const FLD_TOPOS = [
            { motif: 'radar', nodes: [{ x: 0.19, y: 0.34, label: 'LiDAR / IMU', sub: 'Raw Sensor Feed' }, { x: 0.44, y: 0.23, label: 'ROS2 Bus', sub: 'DDS Telemetry' }, { x: 0.50, y: 0.54, label: 'EKF Fusion', sub: '100Hz State Lock' }, { x: 0.25, y: 0.74, label: 'Edge Infer', sub: 'On-Device MCU' }, { x: 0.80, y: 0.49, label: 'UGV / UAV', sub: 'Autonomous Nav' }], edges: [[0, 1], [1, 2], [3, 2], [2, 4], [0, 2]] },
            { motif: 'workflow', nodes: [{ x: 0.16, y: 0.50, label: 'Inbound Lead', sub: 'Webhook Trigger' }, { x: 0.40, y: 0.26, label: 'n8n Router', sub: 'Multi-Agent Loop' }, { x: 0.42, y: 0.72, label: 'Iris / HCP', sub: 'CRM State API' }, { x: 0.66, y: 0.44, label: 'AI Quoter', sub: 'Zero-Touch Ops' }, { x: 0.85, y: 0.52, label: 'Settlement', sub: 'Slack + Invoice' }], edges: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]] },
            { motif: 'reticle', nodes: [{ x: 0.18, y: 0.48, label: 'Frame Stream', sub: 'OpenCV / Video' }, { x: 0.42, y: 0.24, label: 'CLIP ZeroShot', sub: 'Vision-Language' }, { x: 0.50, y: 0.54, label: 'FPN-Attn', sub: 'Anomaly Scores' }, { x: 0.42, y: 0.78, label: '468-Pt Mesh', sub: 'MediaPipe Track' }, { x: 0.82, y: 0.48, label: 'FFmpeg Cut', sub: 'MVTec + Reels' }], edges: [[0, 1], [0, 3], [1, 2], [3, 2], [2, 4]] },
            { motif: 'stream', nodes: [{ x: 0.17, y: 0.34, label: 'NetSuite', sub: 'SuiteQL Extract' }, { x: 0.17, y: 0.68, label: 'AWS S3 Lake', sub: 'Glue Events' }, { x: 0.47, y: 0.36, label: 'Celery Beat', sub: 'Async Workers' }, { x: 0.49, y: 0.66, label: 'Redis Mirror', sub: '10+ Domains' }, { x: 0.82, y: 0.50, label: 'PostgreSQL 18', sub: 'Single Source' }], edges: [[0, 2], [1, 3], [2, 4], [3, 4], [2, 3]] },
            { motif: 'neural', nodes: [{ x: 0.18, y: 0.50, label: 'Input Tensor', sub: 'PyTorch / TF' }, { x: 0.40, y: 0.25, label: 'ViT Encoder', sub: 'Patch Embed' }, { x: 0.42, y: 0.74, label: 'Autoencoder', sub: 'Reconstruction' }, { x: 0.64, y: 0.48, label: 'Attention', sub: 'Latent Space' }, { x: 0.85, y: 0.50, label: 'IEEE Output', sub: 'Verified Eval' }], edges: [[0, 1], [0, 2], [1, 3], [2, 3], [1, 2], [3, 4]] },
            { motif: 'cyclic', nodes: [{ x: 0.20, y: 0.32, label: 'Policy Net', sub: 'Sequential Act' }, { x: 0.50, y: 0.22, label: 'Reward Loop', sub: 'Stochastic Env' }, { x: 0.78, y: 0.36, label: 'Trust Gate', sub: 'TAG Defense' }, { x: 0.66, y: 0.74, label: 'LangGraph', sub: 'Cyclic Agent' }, { x: 0.26, y: 0.72, label: 'Negotiate', sub: 'Game Protocol' }], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 3]] },
            { motif: 'curve', nodes: [{ x: 0.17, y: 0.64, label: 'UNSW-NB15', sub: 'Traffic Flow' }, { x: 0.36, y: 0.36, label: 'ANOVA F-Test', sub: 'Feature Select' }, { x: 0.55, y: 0.60, label: 'Gaussian NB', sub: 'Var Smoothed' }, { x: 0.66, y: 0.28, label: 'XGBoost', sub: 'Ensemble Boost' }, { x: 0.84, y: 0.44, label: '98.67% Acc', sub: 'Kaggle Expert' }], edges: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4]] },
            { motif: 'cache', nodes: [{ x: 0.17, y: 0.50, label: 'User Query', sub: 'Enterprise Req' }, { x: 0.43, y: 0.24, label: 'Gemini Cache', sub: '-85% Latency' }, { x: 0.46, y: 0.74, label: 'Hybrid RAG', sub: 'Pinecone / Atlas' }, { x: 0.68, y: 0.46, label: 'Claude 3.5', sub: 'Sonnet Tool Ops' }, { x: 0.85, y: 0.50, label: 'Auto Action', sub: 'LLMOps Pipeline' }], edges: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [1, 4]] },
            { motif: 'wave', nodes: [{ x: 0.16, y: 0.50, label: 'Twilio SIP', sub: 'Audio Stream' }, { x: 0.37, y: 0.32, label: 'Whisper ASR', sub: 'Segmentation' }, { x: 0.54, y: 0.68, label: 'EN/RU NLU', sub: 'Translation' }, { x: 0.69, y: 0.34, label: 'Cached TTS', sub: 'Memory Cache' }, { x: 0.85, y: 0.52, label: 'Voice Out', sub: 'Cloud Run' }], edges: [[0, 1], [1, 2], [1, 3], [2, 3], [3, 4]] },
            { motif: 'mesh', nodes: [{ x: 0.17, y: 0.48, label: 'Client Req', sub: 'Upstream DNS' }, { x: 0.40, y: 0.26, label: 'Nginx Proxy', sub: 'Reverse TLS' }, { x: 0.52, y: 0.56, label: 'Cloud Run', sub: 'Serverless Scale' }, { x: 0.68, y: 0.26, label: 'Docker CI', sub: 'Multi-Stage' }, { x: 0.84, y: 0.54, label: 'FastAPI 3.12', sub: 'Zero Downtime' }], edges: [[0, 1], [1, 2], [3, 2], [2, 4], [1, 3]] },
            { motif: 'vault', nodes: [{ x: 0.18, y: 0.48, label: 'Repo Sign', sub: 'SHA-256 Commit' }, { x: 0.44, y: 0.23, label: 'HMAC Token', sub: 'PyPI & npm SDK' }, { x: 0.50, y: 0.54, label: 'Ranbval Root', sub: 'Zero-Trust Core' }, { x: 0.42, y: 0.78, label: '3-Layer OTP', sub: 'Entra ID SSO' }, { x: 0.82, y: 0.48, label: 'NIDS Vault', sub: '0 Plaintext' }], edges: [[0, 1], [0, 3], [1, 2], [3, 2], [2, 4]] },
            { motif: 'stack', nodes: [{ x: 0.17, y: 0.34, label: 'React / RN', sub: 'Client UI' }, { x: 0.17, y: 0.68, label: 'WebSockets', sub: 'Live Stream' }, { x: 0.48, y: 0.50, label: 'FastAPI 3.12', sub: '37 RBAC Modules' }, { x: 0.72, y: 0.26, label: 'SDK Package', sub: 'PyPI & npm' }, { x: 0.83, y: 0.62, label: 'Cloud SQL', sub: 'PostgreSQL 18' }], edges: [[0, 2], [1, 2], [2, 3], [2, 4], [0, 1]] }
        ];

        let activeCat = 'all';
        let fldQuery = '';
        let viewMode = 'bento';
        let filteredFields = [...FIELD_DATA];
        let activeOrigIdx = FIELD_DATA[0].origIdx;
        const selectedCompMap = {};
        const exploredFields = new Set();

        // Drawer Topology Canvas State
        let activeCanvasNode = 0;
        let hoverCanvasNode = -1;
        let mousePos = { x: -1, y: -1, active: false };
        let burstPackets = [];
        let pulseRings = [];
        let canvasInView = false;

        // Force-Directed Draggable Physics Constellation State
        let fieldsSectionVisible = true;
        let physicsOrbs = [];
        let physicsSynergyBursts = [];
        let physHoverIdx = -1;
        let physDrag = { orbIdx: -1, startX: 0, startY: 0, moved: false, lastX: 0, lastY: 0, vx: 0, vy: 0 };

        function runWithViewTransition(fn) {
            if (typeof document.startViewTransition === 'function') {
                document.startViewTransition(() => fn());
            } else {
                fn();
            }
        }

        function highlightFieldText(text) {
            if (!text) return '';
            const safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            let hits = 0;
            const re = /\b\d+(?:\.\d+)?(?:\+|%|ms|Hz|m)?\b|\b(?:ROS2|ROS|Byzantine-resilient|FleetGPS|n8n|Voiceflow|CLIP|MVTec AD|MediaPipe 468-point|emotion-analysis|NetSuite ERP|SuiteQL|PostgreSQL 18|AWS Glue|PyTorch|TensorFlow|JISRC|IEEE|LangGraph|Kaggle Expert|ANOVA F-test|UNSW-NB15|Claude 3\.5 Sonnet|Gemini 2\.5 Pro|Pinecone|OpenAI Whisper|Google Cloud Run|GCP Cloud Run|FastAPI|Ranbval|MS Entra ID SSO|React Native|37 functional modules)\b/g;
            return safe.replace(re, (m) => {
                if (hits >= 6 || m.length < 2) return m;
                hits++;
                return `<mark class="cwb-hl">${m}</mark>`;
            });
        }

        function pickLinkForComp(item, compName) {
            if (!item.links.length) return null;
            if (item.links.length === 1) return item.links[0];
            const k = compName.toLowerCase();
            if (/ffmpeg|reel|aws|qpharma|federated|defense|vector|instamail|voiceflow|schedule|cloud|coreimmersive|nids|intrusion|conversations|memory|audio/i.test(k)) {
                const matchSecond = item.links[1];
                if (/ffmpeg|reel|aws|qpharma|federated|vector|instamail|schedule|coreimmersive|nids|conversations/i.test(`${matchSecond.label} ${k}`)) {
                    return matchSecond;
                }
            }
            return item.links[0];
        }

        function triggerSignalCascade(startNodeIdx) {
            const topo = FLD_TOPOS[activeOrigIdx] || FLD_TOPOS[0];
            if (!topo) return;
            activeCanvasNode = Math.max(0, Math.min(topo.nodes.length - 1, startNodeIdx || 0));
            const nd = topo.nodes[activeCanvasNode];
            if (nd) pulseRings.push({ x: nd.x, y: nd.y, r: 0, alpha: 1 });
            topo.edges.forEach(([u, v], eIdx) => {
                const dirMatch = u === activeCanvasNode || v === activeCanvasNode;
                const delay = dirMatch ? 0 : eIdx * 0.14;
                burstPackets.push({ u, v, prog: -delay, speed: 0.022 + Math.random() * 0.008, bright: dirMatch });
            });
            if (fldCanvasHud && nd) {
                fldCanvasHud.textContent = `Tracing ${nd.label} (${nd.sub})`;
            }
        }

        function renderFieldProbe(item, compName) {
            if (!fldProbe || !item) return;
            const targetLink = pickLinkForComp(item, compName);
            const linkHtml = targetLink
                ? `<a class="fld-probe-link" href="${targetLink.url}">Inspect ${targetLink.label} &rarr;</a>`
                : `<a class="fld-probe-link" href="#skills">Explore Skills Matrix &darr;</a>`;
            fldProbe.innerHTML = `
                <span class="fld-probe-text"><i class="fas fa-microchip" style="color:#e5a94c;"></i><span>Focus: <strong>${compName}</strong> &middot; Proven in ${targetLink ? targetLink.label : item.title}</span></span>
                ${linkHtml}
            `;
        }

        function renderDrawerContent(item) {
            if (!item) return;
            activeOrigIdx = item.origIdx;
            exploredFields.add(activeOrigIdx);
            if (fldExploredBadge) fldExploredBadge.textContent = `${exploredFields.size} of ${FIELD_DATA.length} inspected`;

            const posIdx = filteredFields.findIndex(x => x.origIdx === activeOrigIdx);
            const numLabel = String(posIdx >= 0 ? posIdx + 1 : 1).padStart(2, '0');
            const totLabel = String(filteredFields.length).padStart(2, '0');

            if (fldCounterBadge) fldCounterBadge.textContent = `${numLabel} / ${totLabel}`;
            if (fldGhostNum) fldGhostNum.textContent = item.num;
            if (fldCanvasStatus) fldCanvasStatus.innerHTML = `<span class="pulsing-dot"></span> ${item.short.toUpperCase()} TOPOLOGY`;
            if (fldStageBgImg && item.links[0]?.thumb && fldStageBgImg.getAttribute('src') !== item.links[0].thumb) {
                fldStageBgImg.style.opacity = '0.06';
                fldStageBgImg.src = item.links[0].thumb;
                requestAnimationFrame(() => { fldStageBgImg.style.opacity = '0.2'; });
            }

            if (fldStageIcon) fldStageIcon.innerHTML = `<i class="fas ${item.icon}"></i>`;
            if (fldStageBadge) fldStageBadge.textContent = item.badge;
            if (fldStageRole) fldStageRole.textContent = item.role;
            if (fldTitle) fldTitle.textContent = item.title;
            if (fldProofStat) fldProofStat.textContent = item.proofStat;
            if (fldProofSub) fldProofSub.textContent = item.proofSub;

            if (fldDesc) {
                const isNT = document.body.classList.contains('nt-mode');
                fldDesc.innerHTML = highlightFieldText(isNT ? item.descNt : item.descTech);
            }

            const selectedComp = selectedCompMap[item.origIdx] || item.comps[0] || item.title;
            selectedCompMap[item.origIdx] = selectedComp;
            if (fldComps) {
                fldComps.innerHTML = item.comps.map((c, cIdx) =>
                    `<button class="fld-comp-btn${c === selectedComp ? ' is-selected' : ''}" data-comp="${c.replace(/"/g, '&quot;')}" data-nidx="${cIdx % 5}" type="button">${c}</button>`
                ).join('');
            }
            renderFieldProbe(item, selectedComp);

            if (fldLinks) {
                const thumbCards = item.links.map(lk =>
                    `<a class="fld-case-card" href="${lk.url}">
                        ${lk.thumb ? `<img class="fld-case-thumb" src="${lk.thumb}" alt="${lk.label}" loading="lazy"/>` : ''}
                        <span>${lk.label}</span>
                        <i class="fas fa-arrow-up-right-from-square"></i>
                    </a>`
                ).join('');
                fldLinks.innerHTML = `${thumbCards}<a class="fld-skills-jump" href="#skills"><i class="fas fa-sliders-h"></i> Stack Matrix</a>`;
            }

            triggerSignalCascade(0);
        }

        function openFieldDrawer(origIdx) {
            const target = FIELD_DATA.find(x => x.origIdx === origIdx) || filteredFields[0];
            if (!target || !fldDrawerBackdrop) return;
            runWithViewTransition(() => {
                fldDrawerBackdrop.hidden = false;
                fldDrawerBackdrop.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';
                canvasInView = true;
                renderDrawerContent(target);
            });
        }

        function closeFieldDrawer() {
            if (!fldDrawerBackdrop || fldDrawerBackdrop.hidden) return;
            runWithViewTransition(() => {
                fldDrawerBackdrop.hidden = true;
                fldDrawerBackdrop.setAttribute('aria-hidden', 'true');
                document.body.style.overflow = '';
                canvasInView = false;
            });
        }

        function buildHeroKineticWidget(origIdx) {
            if (origIdx === 0) {
                return `<div class="bento-kinetic-widget" aria-hidden="true"><div class="radar-ring"><div class="radar-sweep"></div><i class="fas fa-crosshairs" style="color:#e5a94c;font-size:0.78rem;z-index:2;"></i></div></div>`;
            }
            if (origIdx === 3) {
                const items = ['SuiteQL', 'Celery Beat', 'Redis Mirror', 'PG18 Lake', 'AWS Glue'];
                const chips = items.concat(items).map(t => `<span class="stream-node">${t}</span>`).join('');
                return `<div class="bento-kinetic-widget" aria-hidden="true"><div class="stream-ticker-box"><div class="stream-track">${chips}</div><div class="stream-track" style="animation-duration:12s;animation-direction:reverse;">${chips}</div></div></div>`;
            }
            if (origIdx === 7) {
                return `<div class="bento-kinetic-widget" aria-hidden="true"><div class="latency-bars"><div class="lat-row"><span>Full Context Prompt</span><div class="lat-track"><div class="lat-fill-full"></div></div></div><div class="lat-row"><span style="color:#e5a94c;">Gemini Cache Hit (-85%)</span><div class="lat-track"><div class="lat-fill-fast"></div></div></div></div></div>`;
            }
            return `<div class="bento-kinetic-widget" aria-hidden="true"><div class="cipher-wheel"><div class="cipher-wheel-inner"><i class="fas fa-shield-alt"></i></div></div></div>`;
        }

        let lastPhysW = 0;
        let lastPhysH = 0;

        function initPhysicsOrbs(optW, optH) {
            if (!fldPhysicsCanvas) return;
            const rect = fldPhysicsCanvas.getBoundingClientRect();
            const w = Math.max(320, optW || rect.width || 960);
            const h = Math.max(300, optH || rect.height || 500);
            lastPhysW = w;
            lastPhysH = h;
            const count = filteredFields.length;
            physicsOrbs = filteredFields.map((item, idx) => {
                const ang = (idx / Math.max(1, count)) * Math.PI * 2 - Math.PI * 0.5;
                const rx = w * (idx % 2 === 0 ? 0.35 : 0.21);
                const ry = h * (idx % 2 === 0 ? 0.34 : 0.22);
                const hx = w * 0.5 + Math.cos(ang) * rx;
                const hy = h * 0.48 + Math.sin(ang) * ry;
                return {
                    origIdx: item.origIdx,
                    num: item.num,
                    short: item.short,
                    stat: item.proofStat,
                    x: hx + (Math.random() - 0.5) * 16,
                    y: hy + (Math.random() - 0.5) * 16,
                    vx: 0,
                    vy: 0,
                    homeX: hx,
                    homeY: hy,
                    r: HERO_INDICES.has(item.origIdx) ? 34 : 26
                };
            });
        }

        function renderBentoAndPhysics() {
            const q = fldQuery.trim().toLowerCase();
            filteredFields = FIELD_DATA.filter(item => {
                const catOk = activeCat === 'all' || item.cat === activeCat;
                const qOk = !q || item.searchBlob.includes(q);
                return catOk && qOk;
            });

            const isCompact = activeCat !== 'all' || q.length > 0;
            fldBentoGrid.classList.toggle('is-compact', isCompact);
            const isNT = document.body.classList.contains('nt-mode');

            if (!filteredFields.length) {
                fldBentoGrid.innerHTML = `<div class="cwb-empty-state" style="grid-column:1/-1;">No disciplines match &ldquo;${q.replace(/</g, '&lt;')}&rdquo;. Clear search to inspect all 12 domains.</div>`;
                physicsOrbs = [];
                return;
            }

            fldBentoGrid.innerHTML = filteredFields.map(item => {
                const isHero = !isCompact && HERO_INDICES.has(item.origIdx);
                const bgThumb = item.links[0]?.thumb || '';
                const summary = isNT ? item.descNt : item.descTech;
                const topTags = item.comps.slice(0, isHero ? 4 : 2).map(t => `<span>${t}</span>`).join('');
                const bodyMarkup = isHero
                    ? `<div class="bento-hero-layout">
                        <div>
                            <h3 class="bento-title">${item.title}</h3>
                            <div class="bento-proof-row" style="margin:0.35rem 0;"><strong class="bento-stat">${item.proofStat}</strong></div>
                            <p class="bento-sub">${summary}</p>
                        </div>
                        ${buildHeroKineticWidget(item.origIdx)}
                    </div>`
                    : `<h3 class="bento-title">${item.short}</h3>
                       <div class="bento-proof-row"><strong class="bento-stat">${item.proofStat}</strong></div>
                       <p class="bento-sub">${summary}</p>`;

                return `<button class="fld-bento-card${isHero ? ' is-hero' : ''}" data-orig="${item.origIdx}" type="button">
                    ${bgThumb ? `<img class="bento-bg-thumb" src="${bgThumb}" alt="" loading="lazy"/>` : ''}
                    <div class="bento-scrim" aria-hidden="true"></div>
                    <div class="bento-inner">
                        <div class="bento-head">
                            <span class="bento-num-group">
                                <span class="bento-num">${item.num}</span>
                                <span class="bento-cat-pill">${item.badge}</span>
                            </span>
                            <span class="bento-icon"><i class="fas ${item.icon}"></i></span>
                        </div>
                        ${bodyMarkup}
                        <div class="bento-footer">
                            <div class="bento-tags">${topTags}</div>
                            <span class="bento-cta">Trace <i class="fas fa-arrow-up-right-from-square"></i></span>
                        </div>
                    </div>
                </button>`;
            }).join('');

            initPhysicsOrbs();
        }

        function setFieldsView(mode) {
            viewMode = mode === 'physics' ? 'physics' : 'bento';
            const isPhysics = viewMode === 'physics';
            runWithViewTransition(() => {
                fldBentoGrid.hidden = isPhysics;
                if (fldPhysicsStage) fldPhysicsStage.hidden = !isPhysics;
                if (fldModeBentoBtn) {
                    fldModeBentoBtn.classList.toggle('is-active', !isPhysics);
                    fldModeBentoBtn.setAttribute('aria-pressed', !isPhysics ? 'true' : 'false');
                }
                if (fldModeGraphBtn) {
                    fldModeGraphBtn.classList.toggle('is-active', isPhysics);
                    fldModeGraphBtn.setAttribute('aria-pressed', isPhysics ? 'true' : 'false');
                }
                if (fldSynergyStatus) {
                    fldSynergyStatus.innerHTML = isPhysics
                        ? '<i class="fas fa-hand-pointer"></i> Drag &amp; flick any discipline orb across the gravity web &mdash; click an orb to inspect architecture'
                        : '<i class="fas fa-wand-magic-sparkles"></i> Glide across tiles to illuminate domain clusters &mdash; click any card for interactive architecture &amp; proofs';
                }
                if (isPhysics) {
                    fieldsSectionVisible = true;
                    const sr = fldShowcase.getBoundingClientRect();
                    if (sr.top < 60 || sr.top > window.innerHeight * 0.6) {
                        const y = Math.max(0, window.scrollY + sr.top - 96);
                        window.scrollTo({ top: y, behavior: 'smooth' });
                    }
                    lastPhysW = 0;
                    initPhysicsOrbs();
                }
            });
        }

        // Canvas Rendering Loop (Unique Topology Motif + Signal Burst Physics)
        function drawMotifBackdrop(ctx, w, h, motif, t) {
            ctx.save();
            const cx = w * 0.5;
            const cy = h * 0.5;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
            ctx.lineWidth = 1;
            const step = 34;
            for (let gx = step; gx < w; gx += step) {
                ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
            }
            for (let gy = step; gy < h; gy += step) {
                ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
            }

            if (motif === 'radar') {
                const maxR = Math.min(w, h) * 0.38;
                [0.45, 0.72, 1].forEach(f => {
                    ctx.beginPath();
                    ctx.arc(cx, cy * 1.05, maxR * f, 0, Math.PI * 2);
                    ctx.strokeStyle = 'rgba(229, 169, 76, 0.14)';
                    ctx.stroke();
                });
                const ang = t * 1.15;
                ctx.beginPath();
                ctx.moveTo(cx, cy * 1.05);
                ctx.arc(cx, cy * 1.05, maxR, ang - 0.55, ang);
                ctx.closePath();
                ctx.fillStyle = 'rgba(229, 169, 76, 0.12)';
                ctx.fill();
            } else if (motif === 'wave') {
                const bars = 26;
                const bw = (w * 0.7) / bars;
                for (let b = 0; b < bars; b++) {
                    const bx = w * 0.15 + b * bw;
                    const amp = 14 + Math.sin(t * 3.1 + b * 0.48) * 16 + Math.cos(t * 1.9 - b * 0.3) * 10;
                    ctx.fillStyle = 'rgba(229, 169, 76, 0.16)';
                    ctx.fillRect(bx, cy - Math.abs(amp) * 0.5, bw * 0.55, Math.abs(amp));
                }
            } else if (motif === 'reticle') {
                const sz = Math.min(w, h) * 0.34;
                ctx.strokeStyle = 'rgba(229, 169, 76, 0.2)';
                ctx.strokeRect(cx - sz, cy - sz * 0.72, sz * 2, sz * 1.44);
                const scanY = cy - sz * 0.72 + ((t * 42) % (sz * 1.44));
                ctx.beginPath(); ctx.moveTo(cx - sz, scanY); ctx.lineTo(cx + sz, scanY);
                ctx.strokeStyle = 'rgba(229, 169, 76, 0.42)';
                ctx.stroke();
            } else if (motif === 'vault') {
                ctx.translate(cx, cy);
                ctx.rotate(t * 0.28);
                ctx.beginPath();
                ctx.setLineDash([8, 6]);
                ctx.arc(0, 0, Math.min(w, h) * 0.32, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(229, 169, 76, 0.25)';
                ctx.stroke();
                ctx.rotate(-t * 0.52);
                ctx.beginPath();
                ctx.arc(0, 0, Math.min(w, h) * 0.21, 0, Math.PI * 2);
                ctx.stroke();
            } else if (motif === 'curve') {
                ctx.beginPath();
                ctx.moveTo(w * 0.14, h * 0.76);
                ctx.bezierCurveTo(w * 0.24, h * 0.28, w * 0.55, h * 0.22, w * 0.86, h * 0.22);
                ctx.strokeStyle = 'rgba(229, 169, 76, 0.28)';
                ctx.lineWidth = 2;
                ctx.stroke();
            } else if (motif === 'cache') {
                ctx.beginPath();
                ctx.setLineDash([5, 5]);
                ctx.moveTo(w * 0.17, cy);
                ctx.quadraticCurveTo(w * 0.5, h * 0.12, w * 0.85, cy);
                ctx.strokeStyle = 'rgba(52, 211, 153, 0.28)';
                ctx.lineWidth = 1.6;
                ctx.stroke();
            } else {
                const rad = Math.min(w, h) * (0.28 + 0.02 * Math.sin(t * 2));
                ctx.beginPath();
                ctx.arc(cx, cy, rad, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(229, 169, 76, 0.12)';
                ctx.stroke();
            }
            ctx.restore();
        }

        function drawFieldTopology(nowMs) {
            if (fldCanvasCtx && fldCanvasFrame && canvasInView) {
                const rect = fldCanvasFrame.getBoundingClientRect();
                const dpr = Math.min(window.devicePixelRatio || 1, 2);
                const w = Math.max(100, Math.round(rect.width));
                const h = Math.max(100, Math.round(rect.height));
                if (fldCanvas.width !== w * dpr || fldCanvas.height !== h * dpr) {
                    fldCanvas.width = w * dpr;
                    fldCanvas.height = h * dpr;
                }
                const ctx = fldCanvasCtx;
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                ctx.clearRect(0, 0, w, h);

                const t = nowMs * 0.001;
                const topo = FLD_TOPOS[activeOrigIdx] || FLD_TOPOS[0];
                const compactH = h < 220;
                const padX = Math.max(24, w * 0.07);
                const padY = compactH ? 34 : Math.max(46, h * 0.14);
                const botPad = compactH ? 48 : padY;
                const spanW = w - padX * 2;
                const spanH = Math.max(40, h - padY - botPad);

                drawMotifBackdrop(ctx, w, h, topo.motif, t);

                const pts = topo.nodes.map((nd, ni) => ({
                    x: padX + nd.x * spanW + Math.sin(t * 1.1 + ni * 1.7) * 2.5,
                    y: padY + nd.y * spanH + Math.cos(t * 0.9 + ni * 1.3) * 2.5,
                    label: nd.label,
                    sub: nd.sub
                }));

                // Hit test pointer nearest node
                if (mousePos.active) {
                    let bestD = 38;
                    let found = -1;
                    pts.forEach((pt, pi) => {
                        const d = Math.hypot(mousePos.x - pt.x, mousePos.y - pt.y);
                        if (d < bestD) { bestD = d; found = pi; }
                    });
                    if (found !== hoverCanvasNode) {
                        hoverCanvasNode = found;
                        if (fldCanvasHud) {
                            fldCanvasHud.textContent = found >= 0
                                ? `${pts[found].label} · ${pts[found].sub}`
                                : 'Hover or click any node to trace';
                        }
                    }
                }

                // Draw Edges & Continuous Flow Pulses
                topo.edges.forEach(([u, v], ei) => {
                    const a = pts[u];
                    const b = pts[v];
                    if (!a || !b) return;
                    const hot = u === hoverCanvasNode || v === hoverCanvasNode || u === activeCanvasNode || v === activeCanvasNode;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.strokeStyle = hot ? 'rgba(229, 169, 76, 0.55)' : 'rgba(255, 255, 255, 0.12)';
                    ctx.lineWidth = hot ? 1.8 : 1;
                    ctx.stroke();

                    const f = ((t * 0.42 + ei * 0.21) % 1);
                    const fx = a.x + (b.x - a.x) * f;
                    const fy = a.y + (b.y - a.y) * f;
                    ctx.beginPath();
                    ctx.arc(fx, fy, hot ? 2.8 : 1.9, 0, Math.PI * 2);
                    ctx.fillStyle = hot ? '#fafafa' : 'rgba(229, 169, 76, 0.72)';
                    ctx.fill();
                });

                // Interactive Burst Packets
                burstPackets = burstPackets.filter(pk => pk.prog <= 1);
                burstPackets.forEach(pk => {
                    pk.prog += pk.speed;
                    if (pk.prog < 0) return;
                    const a = pts[pk.u];
                    const b = pts[pk.v];
                    if (!a || !b) return;
                    const bx = a.x + (b.x - a.x) * pk.prog;
                    const by = a.y + (b.y - a.y) * pk.prog;
                    ctx.beginPath();
                    ctx.arc(bx, by, pk.bright ? 4.4 : 3.2, 0, Math.PI * 2);
                    ctx.fillStyle = pk.bright ? '#e5a94c' : '#fafafa';
                    ctx.fill();
                });

                // Sonar Pulse Rings
                pulseRings = pulseRings.filter(rg => rg.alpha > 0.02);
                pulseRings.forEach(rg => {
                    rg.r += 1.4;
                    rg.alpha *= 0.94;
                    const rx = padX + rg.x * spanW;
                    const ry = padY + rg.y * spanH;
                    ctx.beginPath();
                    ctx.arc(rx, ry, rg.r, 0, Math.PI * 2);
                    ctx.strokeStyle = `rgba(229, 169, 76, ${rg.alpha.toFixed(2)})`;
                    ctx.lineWidth = 1.5;
                    ctx.stroke();
                });

                // Draw Nodes & Labels
                const compScreen = w < 440 || h < 220;
                pts.forEach((pt, pi) => {
                    const isAct = pi === activeCanvasNode;
                    const isHov = pi === hoverCanvasNode;
                    const rad = compScreen ? (isAct || isHov ? 8.8 : 6.5) : (isAct || isHov ? 11.5 : 8.5);

                    if (isAct || isHov) {
                        ctx.beginPath();
                        ctx.arc(pt.x, pt.y, rad + 6, 0, Math.PI * 2);
                        ctx.fillStyle = 'rgba(229, 169, 76, 0.14)';
                        ctx.fill();
                    }

                    ctx.beginPath();
                    ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
                    ctx.fillStyle = isAct ? '#17130a' : '#08090d';
                    ctx.fill();
                    ctx.lineWidth = isAct || isHov ? 2.2 : 1.3;
                    ctx.strokeStyle = isAct || isHov ? '#e5a94c' : 'rgba(255, 255, 255, 0.35)';
                    ctx.stroke();

                    ctx.beginPath();
                    ctx.arc(pt.x, pt.y, isAct ? 3.2 : 2.2, 0, Math.PI * 2);
                    ctx.fillStyle = isAct || isHov ? '#e5a94c' : '#fafafa';
                    ctx.fill();

                    ctx.font = `700 ${compScreen ? 10 : 11}px "JetBrains Mono", monospace`;
                    ctx.textAlign = 'center';
                    ctx.fillStyle = isAct || isHov ? '#fafafa' : '#b4b9c4';
                    ctx.fillText(pt.label, pt.x, pt.y + rad + 13);
                });
            }
            requestAnimationFrame(drawFieldTopology);
        }

        if (fldCanvasFrame) {
            fldCanvasFrame.addEventListener('pointermove', (e) => {
                const r = fldCanvasFrame.getBoundingClientRect();
                mousePos = { x: e.clientX - r.left, y: e.clientY - r.top, active: true };
                fldCanvasFrame.style.setProperty('--vx', `${mousePos.x.toFixed(1)}px`);
                fldCanvasFrame.style.setProperty('--vy', `${mousePos.y.toFixed(1)}px`);
            });
            fldCanvasFrame.addEventListener('pointerleave', () => {
                mousePos.active = false;
                hoverCanvasNode = -1;
            });
            fldCanvasFrame.addEventListener('click', (e) => {
                if (e.target.closest('#fldPulseBtn')) return;
                const hitIdx = hoverCanvasNode >= 0 ? hoverCanvasNode : ((activeCanvasNode + 1) % 5);
                triggerSignalCascade(hitIdx);
                const curItem = filteredFields.find(x => x.origIdx === activeOrigIdx) || FIELD_DATA[activeOrigIdx];
                if (curItem && curItem.comps[hitIdx] && fldComps) {
                    const comp = curItem.comps[hitIdx];
                    selectedCompMap[activeOrigIdx] = comp;
                    fldComps.querySelectorAll('.fld-comp-btn').forEach(b => b.classList.toggle('is-selected', b.dataset.comp === comp));
                    renderFieldProbe(curItem, comp);
                }
            });
        }
        if (fldPulseBtn) {
            fldPulseBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const topo = FLD_TOPOS[activeOrigIdx] || FLD_TOPOS[0];
                triggerSignalCascade((activeCanvasNode + 1) % topo.nodes.length);
            });
        }

        // Physics Constellation Simulation & Renderer
        function drawPhysicsConstellation() {
            if (fldPhysicsCtx && fldPhysicsCanvas && viewMode === 'physics') {
                const rect = fldPhysicsCanvas.getBoundingClientRect();
                const onScreen = rect.bottom > -250 && rect.top < window.innerHeight + 250;
                if (onScreen && rect.width > 60 && rect.height > 60) {
                    const dpr = Math.min(window.devicePixelRatio || 1, 2);
                    const w = Math.round(rect.width);
                    const h = Math.round(rect.height);
                    if (fldPhysicsCanvas.width !== w * dpr || fldPhysicsCanvas.height !== h * dpr) {
                        fldPhysicsCanvas.width = w * dpr;
                        fldPhysicsCanvas.height = h * dpr;
                    }
                    if (!physicsOrbs.length || Math.abs(w - lastPhysW) > 20 || Math.abs(h - lastPhysH) > 20) {
                        initPhysicsOrbs(w, h);
                    }
                    const ctx = fldPhysicsCtx;
                    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                    ctx.clearRect(0, 0, w, h);

                    // Subtle background dot grid
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
                    for (let x = 28; x < w; x += 36) {
                        for (let y = 28; y < h; y += 36) {
                            ctx.fillRect(x, y, 1, 1);
                        }
                    }

                    // Spring + Pairwise Repulsion Physics
                    for (let i = 0; i < physicsOrbs.length; i++) {
                        const a = physicsOrbs[i];
                        if (physDrag.orbIdx !== i) {
                            a.vx += (a.homeX - a.x) * 0.012;
                            a.vy += (a.homeY - a.y) * 0.012;
                            for (let j = i + 1; j < physicsOrbs.length; j++) {
                                const b = physicsOrbs[j];
                                const dx = b.x - a.x;
                                const dy = b.y - a.y;
                                const dist = Math.max(1, Math.hypot(dx, dy));
                                const minDist = a.r + b.r + 36;
                                if (dist < minDist) {
                                    const force = ((minDist - dist) / minDist) * 0.55;
                                    const nx = dx / dist;
                                    const ny = dy / dist;
                                    a.vx -= nx * force;
                                    a.vy -= ny * force;
                                    if (physDrag.orbIdx !== j) {
                                        b.vx += nx * force;
                                        b.vy += ny * force;
                                    }
                                }
                            }
                            a.vx *= 0.89;
                            a.vy *= 0.89;
                            a.x = Math.max(a.r + 18, Math.min(w - a.r - 18, a.x + a.vx));
                            a.y = Math.max(a.r + 18, Math.min(h - a.r - 34, a.y + a.vy));
                        }
                    }

                    // Draw Cross-Domain Synergy Edges
                    const orbMap = new Map(physicsOrbs.map(o => [o.origIdx, o]));
                    const drawnPairs = new Set();
                    physicsOrbs.forEach((orb, idx) => {
                        const peers = SYNERGY_MAP[orb.origIdx] || [];
                        peers.forEach(pOrig => {
                            const targetOrb = orbMap.get(pOrig);
                            if (!targetOrb) return;
                            const key = orb.origIdx < pOrig ? `${orb.origIdx}-${pOrig}` : `${pOrig}-${orb.origIdx}`;
                            if (drawnPairs.has(key)) return;
                            drawnPairs.add(key);

                            const hot = idx === physHoverIdx || physicsOrbs[physHoverIdx]?.origIdx === pOrig;
                            ctx.beginPath();
                            ctx.moveTo(orb.x, orb.y);
                            ctx.lineTo(targetOrb.x, targetOrb.y);
                            ctx.strokeStyle = hot ? 'rgba(229, 169, 76, 0.58)' : 'rgba(255, 255, 255, 0.075)';
                            ctx.lineWidth = hot ? 1.8 : 1;
                            ctx.stroke();
                        });
                    });

                    // Synergy Wave Pulses
                    physicsSynergyBursts = physicsSynergyBursts.filter(b => b.prog <= 1);
                    physicsSynergyBursts.forEach(b => {
                        b.prog += b.speed;
                        if (b.prog < 0) return;
                        const oa = orbMap.get(b.from);
                        const ob = orbMap.get(b.to);
                        if (!oa || !ob) return;
                        const px = oa.x + (ob.x - oa.x) * b.prog;
                        const py = oa.y + (ob.y - oa.y) * b.prog;
                        ctx.beginPath();
                        ctx.arc(px, py, 3.6, 0, Math.PI * 2);
                        ctx.fillStyle = '#e5a94c';
                        ctx.fill();
                    });

                    // Draw Discipline Orbs
                    physicsOrbs.forEach((orb, idx) => {
                        const isHov = idx === physHoverIdx;
                        const linkedToHov = physHoverIdx >= 0 && (SYNERGY_MAP[physicsOrbs[physHoverIdx]?.origIdx] || []).includes(orb.origIdx);
                        const dim = physHoverIdx >= 0 && !isHov && !linkedToHov;

                        ctx.save();
                        ctx.globalAlpha = dim ? 0.35 : 1;
                        if (isHov || linkedToHov) {
                            ctx.beginPath();
                            ctx.arc(orb.x, orb.y, orb.r + 8, 0, Math.PI * 2);
                            ctx.fillStyle = 'rgba(229, 169, 76, 0.14)';
                            ctx.fill();
                        }

                        ctx.beginPath();
                        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
                        ctx.fillStyle = isHov ? '#1a150b' : '#0b0c10';
                        ctx.fill();
                        ctx.lineWidth = isHov || linkedToHov ? 2 : 1.1;
                        ctx.strokeStyle = isHov || linkedToHov ? '#e5a94c' : 'rgba(255, 255, 255, 0.18)';
                        ctx.stroke();

                        ctx.textAlign = 'center';
                        ctx.font = '700 10px "JetBrains Mono", monospace';
                        ctx.fillStyle = '#e5a94c';
                        ctx.fillText(orb.num, orb.x, orb.y - 2);

                        ctx.font = '700 10.5px "Space Grotesk", sans-serif';
                        ctx.fillStyle = '#fafafa';
                        ctx.fillText(orb.short, orb.x, orb.y + 12);
                        ctx.restore();
                    });
                }
            }
            requestAnimationFrame(drawPhysicsConstellation);
        }

        // Pointer Proximity Radial Border Illumination (Raycast/Linear Signature Effect)
        let pendingBentoPtr = null;
        fldBentoGrid.addEventListener('pointermove', (e) => {
            pendingBentoPtr = { x: e.clientX, y: e.clientY };
        });
        fldBentoGrid.addEventListener('pointerover', (e) => {
            const card = e.target.closest('.fld-bento-card[data-orig]');
            if (!card) return;
            const orig = Number(card.dataset.orig);
            const peers = SYNERGY_MAP[orig] || [];
            fldBentoGrid.classList.add('has-synergy');
            fldBentoGrid.querySelectorAll('.fld-bento-card').forEach(c => {
                const o = Number(c.dataset.orig);
                c.classList.toggle('is-synergy-source', o === orig);
                c.classList.toggle('is-synergy-linked', peers.includes(o));
            });
            const curItem = FIELD_DATA.find(x => x.origIdx === orig);
            if (fldSynergyStatus && curItem) {
                const peerNames = peers.map(p => FIELD_DATA[p]?.short).filter(Boolean).join(' · ');
                fldSynergyStatus.innerHTML = `<i class="fas fa-project-diagram"></i> <strong>${curItem.short}</strong> links directly with: ${peerNames}`;
            }
        });
        fldBentoGrid.addEventListener('pointerleave', () => {
            fldBentoGrid.classList.remove('has-synergy');
            fldBentoGrid.querySelectorAll('.fld-bento-card').forEach(c => {
                c.classList.remove('is-synergy-source', 'is-synergy-linked');
                c.style.setProperty('--gx', '-500px');
                c.style.setProperty('--gy', '-500px');
            });
            if (fldSynergyStatus) {
                fldSynergyStatus.innerHTML = '<i class="fas fa-wand-magic-sparkles"></i> Glide across tiles to illuminate domain clusters &mdash; click any card for interactive architecture &amp; proofs';
            }
        });
        fldBentoGrid.addEventListener('click', (e) => {
            const card = e.target.closest('.fld-bento-card[data-orig]');
            if (!card) return;
            openFieldDrawer(Number(card.dataset.orig) || 0);
        });

        function tickBentoGlow() {
            if (pendingBentoPtr && viewMode === 'bento') {
                const { x, y } = pendingBentoPtr;
                pendingBentoPtr = null;
                fldBentoGrid.querySelectorAll('.fld-bento-card').forEach(card => {
                    const r = card.getBoundingClientRect();
                    card.style.setProperty('--gx', `${(x - r.left).toFixed(1)}px`);
                    card.style.setProperty('--gy', `${(y - r.top).toFixed(1)}px`);
                });
            }
            requestAnimationFrame(tickBentoGlow);
        }

        // Physics Constellation Pointer Drag/Flick/Click
        if (fldPhysicsCanvas) {
            fldPhysicsCanvas.addEventListener('pointermove', (e) => {
                const r = fldPhysicsCanvas.getBoundingClientRect();
                const px = e.clientX - r.left;
                const py = e.clientY - r.top;
                if (physDrag.orbIdx >= 0) {
                    const orb = physicsOrbs[physDrag.orbIdx];
                    if (orb) {
                        physDrag.vx = px - physDrag.lastX;
                        physDrag.vy = py - physDrag.lastY;
                        physDrag.lastX = px;
                        physDrag.lastY = py;
                        orb.x = px;
                        orb.y = py;
                        if (Math.hypot(px - physDrag.startX, py - physDrag.startY) > 6) physDrag.moved = true;
                    }
                    return;
                }
                let found = -1;
                for (let i = physicsOrbs.length - 1; i >= 0; i--) {
                    const o = physicsOrbs[i];
                    if (Math.hypot(px - o.x, py - o.y) <= o.r + 6) { found = i; break; }
                }
                physHoverIdx = found;
                if (fldPhysicsHud) {
                    if (found >= 0) {
                        const o = physicsOrbs[found];
                        fldPhysicsHud.textContent = `${o.num} ${o.short} · ${o.stat} (drag to flick or click to inspect)`;
                    } else {
                        fldPhysicsHud.textContent = 'Drag & flick any orb · Click orb to inspect architecture';
                    }
                }
            });
            fldPhysicsCanvas.addEventListener('pointerdown', (e) => {
                const r = fldPhysicsCanvas.getBoundingClientRect();
                const px = e.clientX - r.left;
                const py = e.clientY - r.top;
                for (let i = physicsOrbs.length - 1; i >= 0; i--) {
                    const o = physicsOrbs[i];
                    if (Math.hypot(px - o.x, py - o.y) <= o.r + 8) {
                        physDrag = { orbIdx: i, startX: px, startY: py, moved: false, lastX: px, lastY: py, vx: 0, vy: 0 };
                        fldPhysicsCanvas.classList.add('is-dragging');
                        fldPhysicsCanvas.setPointerCapture?.(e.pointerId);
                        break;
                    }
                }
            });
            const endPhysicsDrag = () => {
                if (physDrag.orbIdx < 0) return;
                const orb = physicsOrbs[physDrag.orbIdx];
                const wasClick = !physDrag.moved;
                if (orb) {
                    orb.vx = physDrag.vx * 0.7;
                    orb.vy = physDrag.vy * 0.7;
                }
                physDrag.orbIdx = -1;
                fldPhysicsCanvas.classList.remove('is-dragging');
                if (wasClick && orb) openFieldDrawer(orb.origIdx);
            };
            fldPhysicsCanvas.addEventListener('pointerup', endPhysicsDrag);
            fldPhysicsCanvas.addEventListener('pointercancel', endPhysicsDrag);
        }

        if (fldAllPulseBtn) {
            fldAllPulseBtn.addEventListener('click', () => {
                physicsOrbs.forEach((orb, oi) => {
                    (SYNERGY_MAP[orb.origIdx] || []).forEach((peer, pi) => {
                        physicsSynergyBursts.push({ from: orb.origIdx, to: peer, prog: -(oi * 0.04 + pi * 0.05), speed: 0.025 });
                    });
                });
                if (fldPhysicsHud) fldPhysicsHud.textContent = 'Cascading cross-domain signal impulse across 12 nodes...';
            });
        }
        if (fldResetPhysicsBtn) fldResetPhysicsBtn.addEventListener('click', initPhysicsOrbs);

        if ('IntersectionObserver' in window) {
            new IntersectionObserver((entries) => {
                fieldsSectionVisible = entries[0]?.isIntersecting ?? true;
            }, { rootMargin: '220px' }).observe(fldSection);
        }

        if (fldModeBentoBtn) fldModeBentoBtn.addEventListener('click', () => setFieldsView('bento'));
        if (fldModeGraphBtn) fldModeGraphBtn.addEventListener('click', () => setFieldsView('physics'));

        if (fldComps) {
            fldComps.addEventListener('mouseenter', (e) => {
                const compBtn = e.target.closest('.fld-comp-btn[data-nidx]');
                if (compBtn) activeCanvasNode = Number(compBtn.dataset.nidx) || 0;
            }, true);
            fldComps.addEventListener('click', (e) => {
                const compBtn = e.target.closest('.fld-comp-btn[data-comp]');
                if (!compBtn) return;
                const comp = compBtn.dataset.comp;
                selectedCompMap[activeOrigIdx] = comp;
                fldComps.querySelectorAll('.fld-comp-btn').forEach(b => b.classList.toggle('is-selected', b === compBtn));
                const cur = filteredFields.find(x => x.origIdx === activeOrigIdx) || FIELD_DATA[activeOrigIdx];
                if (cur) renderFieldProbe(cur, comp);
                triggerSignalCascade(Number(compBtn.dataset.nidx) || 0);
            });
        }

        fldFilterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const cat = btn.dataset.fcat || 'all';
                if (cat === activeCat) return;
                activeCat = cat;
                fldFilterBtns.forEach(b => b.classList.toggle('active', b === btn));
                runWithViewTransition(renderBentoAndPhysics);
            });
        });

        if (fldSearchInput) {
            fldSearchInput.addEventListener('input', () => {
                fldQuery = fldSearchInput.value || '';
                renderBentoAndPhysics();
            });
        }

        function stepDrawerField(delta) {
            if (!filteredFields.length) return;
            const cur = filteredFields.findIndex(x => x.origIdx === activeOrigIdx);
            const next = (cur + delta + filteredFields.length) % filteredFields.length;
            renderDrawerContent(filteredFields[next]);
        }

        if (fldPrevBtn) fldPrevBtn.addEventListener('click', () => stepDrawerField(-1));
        if (fldNextBtn) fldNextBtn.addEventListener('click', () => stepDrawerField(1));
        if (fldDrawerClose) fldDrawerClose.addEventListener('click', closeFieldDrawer);
        if (fldDrawerBackdrop) {
            fldDrawerBackdrop.addEventListener('click', (e) => {
                if (e.target === fldDrawerBackdrop) closeFieldDrawer();
            });
        }
        window.addEventListener('keydown', (e) => {
            if (!fldDrawerBackdrop || fldDrawerBackdrop.hidden) return;
            if (e.key === 'Escape') closeFieldDrawer();
            else if (e.key === 'ArrowRight') { e.preventDefault(); stepDrawerField(1); }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); stepDrawerField(-1); }
        });

        new MutationObserver(() => {
            renderBentoAndPhysics();
            if (fldDrawerBackdrop && !fldDrawerBackdrop.hidden && fldDesc) {
                const cur = FIELD_DATA.find(x => x.origIdx === activeOrigIdx);
                if (cur) {
                    const isNT = document.body.classList.contains('nt-mode');
                    fldDesc.innerHTML = highlightFieldText(isNT ? cur.descNt : cur.descTech);
                }
            }
        }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

        fldSection.classList.add('is-showcase-ready');
        renderBentoAndPhysics();
        requestAnimationFrame(tickBentoGlow);
        requestAnimationFrame(drawPhysicsConstellation);
        requestAnimationFrame(drawFieldTopology);
    }

    // ─── Back to Top & Live Radial Scroll Progress Ring ──
    const backToTop = document.getElementById('back-to-top');
    const bttRingFill = document.getElementById('bttRingFill');
    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        const maxY = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const frac = Math.max(0, Math.min(1, y / maxY));
        if (backToTop) backToTop.classList.toggle('visible', y > 500);
        if (bttRingFill) bttRingFill.style.strokeDashoffset = `${(132 * (1 - frac)).toFixed(1)}`;
    }, { passive: true });
    if (backToTop) backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // ─── Smooth Scroll ────────────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', (e) => {
            const target = document.querySelector(a.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
        });
    });

    // ─── Toast Notification Helper & Email Copy ───────
    const appToast = document.getElementById('appToast');
    let toastTimer = null;
    function showToast(msg) {
        if (!appToast || !msg) return;
        appToast.textContent = msg;
        appToast.classList.add('is-shown');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => appToast.classList.remove('is-shown'), 2200);
    }

    const copyEmailBtn = document.getElementById('copyEmailBtn');
    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', () => {
            const addr = 'ahsantariq0724@gmail.com';
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(addr).catch(() => {});
            }
            showToast(`Copied ${addr}`);
        });
    }

    // ─── Dual-Buffer Streaming Split Cinema Controller (Zero-Black Crossfade) ──
    const vidA = document.getElementById('heroCinemaVideoA');
    const vidB = document.getElementById('heroCinemaVideoB');
    const heroReelToggleBtn = document.getElementById('heroReelToggleBtn');
    const heroReelBars = [...document.querySelectorAll('#heroReelBars .hero-reel-bar')];

    if (vidA && vidB && heroReelBars.length && !isPdfMode) {
        const HERO_REELS = [
            { src: 'assets/videos/hero-portrait-glasses.mp4', theme: 'portrait' },
            { src: 'assets/videos/hero-engineer-workstation.mp4', theme: 'workstation' },
            { src: 'assets/videos/hero-studio-keynote.mp4', theme: 'keynote' },
            { src: 'assets/videos/hero-studio-wide.mp4', theme: 'keynote' }
        ];

        let reelIdx = 0;
        let activeBuf = vidA;
        let standbyBuf = vidB;
        let reelPausedByUser = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let preloadedIdx = -1;

        function preloadNext(fromIdx) {
            const nextIdx = (fromIdx + 1) % HERO_REELS.length;
            if (preloadedIdx === nextIdx) return;
            const next = HERO_REELS[nextIdx];
            if (!standbyBuf.src.endsWith(next.src)) {
                standbyBuf.src = next.src;
                standbyBuf.dataset.reelTheme = next.theme;
                standbyBuf.load();
            }
            preloadedIdx = nextIdx;
        }

        function updateReelHud() {
            heroReelBars.forEach((btn, i) => {
                btn.classList.toggle('is-active', i === reelIdx);
                btn.setAttribute('aria-selected', i === reelIdx ? 'true' : 'false');
                if (i !== reelIdx) btn.style.setProperty('--reel-prog', '0');
            });
            if (heroReelToggleBtn) {
                heroReelToggleBtn.setAttribute('aria-pressed', reelPausedByUser ? 'true' : 'false');
                heroReelToggleBtn.innerHTML = reelPausedByUser
                    ? '<i class="fas fa-play"></i>'
                    : '<i class="fas fa-pause"></i>';
            }
        }

        function swapTo(nextIdx, autoPlay = !reelPausedByUser) {
            reelIdx = ((nextIdx % HERO_REELS.length) + HERO_REELS.length) % HERO_REELS.length;
            const cur = HERO_REELS[reelIdx];
            updateReelHud();

            const finishSwap = () => {
                standbyBuf.dataset.reelTheme = cur.theme;
                standbyBuf.currentTime = 0;
                const doneReveal = () => {
                    activeBuf.classList.remove('is-active');
                    activeBuf.setAttribute('aria-hidden', 'true');
                    activeBuf.pause();
                    standbyBuf.classList.add('is-active');
                    standbyBuf.removeAttribute('aria-hidden');
                    const prev = activeBuf;
                    activeBuf = standbyBuf;
                    standbyBuf = prev;
                    preloadedIdx = -1;
                    preloadNext(reelIdx);
                };
                if (autoPlay) {
                    const p = standbyBuf.play();
                    if (p && p.then) p.then(doneReveal).catch(doneReveal);
                    else doneReveal();
                } else {
                    doneReveal();
                }
            };

            if (!standbyBuf.src.endsWith(cur.src)) {
                standbyBuf.src = cur.src;
                standbyBuf.load();
            }
            if (standbyBuf.readyState >= 2) {
                finishSwap();
            } else {
                let settled = false;
                const onReady = () => {
                    if (settled) return;
                    settled = true;
                    finishSwap();
                };
                standbyBuf.addEventListener('loadeddata', onReady, { once: true });
                standbyBuf.addEventListener('canplay', onReady, { once: true });
            }
        }

        [vidA, vidB].forEach(v => {
            v.addEventListener('timeupdate', () => {
                if (v !== activeBuf || !v.duration || !isFinite(v.duration)) return;
                const pct = Math.min(1, Math.max(0, v.currentTime / v.duration));
                heroReelBars[reelIdx]?.style.setProperty('--reel-prog', pct.toFixed(3));
            });
            v.addEventListener('ended', () => {
                if (v === activeBuf && !reelPausedByUser) swapTo(reelIdx + 1, true);
            });
        });

        heroReelBars.forEach((btn) => {
            btn.addEventListener('click', () => {
                const idx = Number(btn.dataset.reel);
                if (!Number.isNaN(idx) && idx !== reelIdx) swapTo(idx, !reelPausedByUser);
            });
        });

        if (heroReelToggleBtn) {
            heroReelToggleBtn.addEventListener('click', () => {
                reelPausedByUser = !reelPausedByUser;
                updateReelHud();
                if (reelPausedByUser) activeBuf.pause();
                else activeBuf.play().catch(() => {});
            });
        }

        const heroEl = document.getElementById('hero');
        if (heroEl && 'IntersectionObserver' in window) {
            const heroVisObs = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !reelPausedByUser) activeBuf.play().catch(() => {});
                    else if (!entry.isIntersecting) activeBuf.pause();
                });
            }, { threshold: 0.1 });
            heroVisObs.observe(heroEl);
        }

        updateReelHud();
        if (!reelPausedByUser) {
            activeBuf.play().catch(() => {});
            setTimeout(() => preloadNext(0), 600);
        } else {
            activeBuf.pause();
        }
    }

    // ─── Kinetic Hero Cipher Decode & Magnetic Controls ──
    const heroRoleEl = document.getElementById('heroRoleScramble');
    if (heroRoleEl && !isPdfMode) {
        const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/%+';
        const roleSpans = [...heroRoleEl.querySelectorAll('.hero-role-title')];
        roleSpans.forEach((sp, sIdx) => {
            const targetText = sp.textContent.trim();
            let frame = 0;
            const totalFrames = 14 + sIdx * 3;
            const iv = setInterval(() => {
                frame++;
                const revealRatio = frame / totalFrames;
                sp.textContent = targetText.split('').map((ch, ci) => {
                    if (ch === ' ') return ' ';
                    if (ci / targetText.length <= revealRatio) return ch;
                    return glyphs[Math.floor(Math.random() * glyphs.length)];
                }).join('');
                if (frame >= totalFrames) {
                    sp.textContent = targetText;
                    clearInterval(iv);
                }
            }, 20);
        });
    }

    document.querySelectorAll('.hero-actions .btn, .social-links a, .cmd-trigger-btn, .hero-cmd-cue').forEach(el => {
        el.addEventListener('pointermove', (e) => {
            if (e.pointerType === 'touch') return;
            const r = el.getBoundingClientRect();
            const dx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 9;
            const dy = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 9;
            el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        });
        el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });

    // Unify Lower Portfolio Cards with Pointer Proximity Radial Illumination
    const proxCards = [...document.querySelectorAll('.skill-category, .freelance-card, .research-card, .reviewer-card, .award-card, .cert-category-card, .contact-card')];
    proxCards.forEach(card => {
        card.addEventListener('pointermove', (e) => {
            if (e.pointerType === 'touch') return;
            const r = card.getBoundingClientRect();
            card.style.setProperty('--gx', `${(e.clientX - r.left).toFixed(1)}px`);
            card.style.setProperty('--gy', `${(e.clientY - r.top).toFixed(1)}px`);
        });
        card.addEventListener('pointerleave', () => {
            card.style.setProperty('--gx', '-500px');
            card.style.setProperty('--gy', '-500px');
        });
    });

    // ─── Raycast / Linear Global Cmd+K Command Palette ───
    const cmdBackdrop = document.getElementById('cmdPaletteBackdrop');
    const cmdInput = document.getElementById('cmdPaletteInput');
    const cmdList = document.getElementById('cmdPaletteList');
    const cmdOpenBtn = document.getElementById('cmdOpenBtn');
    const heroCmdBtn = document.getElementById('heroCmdBtn');

    if (cmdBackdrop && cmdInput && cmdList) {
        const CMD_ENTRIES = [
            { group: 'Actions', icon: 'fa-flask', title: 'Open Ranbval Interactive Lab', sub: 'Test live SDK auth verification & simulation terminals', tag: 'Action', run: () => {
                (document.getElementById('productsTrack') || document.getElementById('products'))?.scrollIntoView({ behavior: 'smooth' });
                setTimeout(() => document.getElementById('prodModeSandboxBtn')?.click(), 380);
            }},
            { group: 'Actions', icon: 'fa-diagram-project', title: 'Launch Domains Physics Constellation', sub: 'Drag & flick 12 spring-physics engineering domains', tag: 'Action', run: () => {
                document.getElementById('fields')?.scrollIntoView({ behavior: 'smooth' });
                setTimeout(() => document.getElementById('fldModeGraphBtn')?.click(), 260);
            }},
            { group: 'Actions', icon: 'fa-exchange-alt', title: 'Toggle Technical / Plain English Mode', sub: 'Switch portfolio jargon level globally', tag: 'Mode', run: () => {
                const isNT = document.body.classList.contains('nt-mode');
                setViewMode(isNT ? 'tech' : 'nt');
                showToast(isNT ? 'Switched to Technical Architecture Mode' : 'Switched to Plain English Mode');
            }},
            { group: 'Actions', icon: 'fa-copy', title: 'Copy Contact Email (ahsantariq0724@gmail.com)', sub: 'Copy direct email to clipboard', tag: 'Copy', run: () => document.getElementById('copyEmailBtn')?.click() }
        ];

        // Index 6 Ranbval Products
        document.querySelectorAll('#prodArchiveGrid .product-showcase-card').forEach((c, idx) => {
            const title = (c.querySelector('.prod-title')?.textContent || '').trim();
            const domain = c.dataset.prodDomain || '';
            const keywords = `${c.textContent || ''} ${Object.values(c.dataset || {}).join(' ')}`.trim();
            CMD_ENTRIES.push({
                group: 'Ranbval Products',
                icon: 'fa-cube',
                title,
                sub: domain,
                tag: 'Product',
                keywords,
                run: () => {
                    document.querySelector(`#prodRail .psb-rail-item[data-pidx="${idx}"]`)?.click();
                }
            });
        });

        // Index 12 Domains of Expertise
        document.querySelectorAll('#fieldsArchiveGrid .field-card').forEach((c, idx) => {
            const title = (c.querySelector('.field-title')?.textContent || '').trim();
            const stat = c.dataset.fldProofStat || '';
            const keywords = `${c.textContent || ''} ${Object.values(c.dataset || {}).join(' ')}`.trim();
            CMD_ENTRIES.push({
                group: 'Domains of Expertise',
                icon: c.dataset.fldIcon || 'fa-layer-group',
                title,
                sub: stat,
                tag: 'Domain',
                keywords,
                run: () => {
                    document.getElementById('fldModeBentoBtn')?.click();
                    document.getElementById('fields')?.scrollIntoView({ behavior: 'smooth' });
                    setTimeout(() => document.querySelector(`.fld-bento-card[data-orig="${idx}"]`)?.click(), 280);
                }
            });
        });

        // Index 24 Case Studies
        document.querySelectorAll('.case-study-feature-card[data-project-slug]').forEach((c) => {
            const slug = c.dataset.projectSlug || '';
            const title = (c.querySelector('h3 a')?.textContent || slug).trim();
            const cat = (c.dataset.category || 'system').toUpperCase();
            const keywords = `${slug} ${c.textContent || ''}`.trim();
            CMD_ENTRIES.push({
                group: '24 Shipped Case Studies',
                icon: 'fa-folder-open',
                title,
                sub: `Inspect ${cat} architecture on Cinema Stage`,
                tag: cat,
                keywords,
                run: () => {
                    document.querySelector('.projects-filter-bar .project-filter-btn[data-filter="all"]')?.click();
                    const row = document.querySelector(`#cwbDeck .cwb-row[data-slug="${slug}"]`);
                    if (row) row.click();
                    else document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });

        // Index #skills Categories so clicked skill tags always resolve to architecture context
        document.querySelectorAll('#skills .skill-category').forEach((card) => {
            const title = (card.querySelector('h3')?.textContent || '').replace(/\s+/g, ' ').trim();
            const pills = [...card.querySelectorAll('.skill-tags span')].map(s => s.textContent.replace(/\s+/g, ' ').trim()).join(', ');
            CMD_ENTRIES.push({
                group: 'Technical Stack',
                icon: 'fa-microchip',
                title,
                sub: pills.length > 78 ? `${pills.slice(0, 75)}...` : pills,
                tag: 'Stack',
                keywords: `${title} ${pills}`,
                run: () => card.scrollIntoView({ behavior: 'smooth', block: 'center' })
            });
        });

        // Quick Section Navigation
        [
            ['#achievements', 'Engineering Telemetry', 'PyPI/npm, Kaggle & live benchmarks'],
            ['#clients', 'Global Clients 3D Globe', 'Worldwide enterprise systems ledger'],
            ['#skills', 'Technical Skills Matrix', 'Production languages & infra stack'],
            ['#research', 'Research & Publications', '6 JISRC, Zenodo DOI, PyPI/npm & 5D labs'],
            ['#reviewer', 'Reviewer Credentials', 'WoS OMK-7734-2025 & 5 Excellence Certificates'],
            ['#awards', 'Grants, Funding & Credentials', 'NLnet NGI, Ignite National Grant & 7 Certs'],
            ['#contact', 'Contact & Collaboration', 'Direct engineering inquiry']
        ].forEach(([href, title, sub]) => {
            CMD_ENTRIES.push({
                group: 'Sections',
                icon: 'fa-compass',
                title,
                sub,
                tag: 'Jump',
                run: () => document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
            });
        });

        let cmdMatches = [];
        let cmdSelected = 0;

        function entryMatches(e, qLower) {
            return !qLower || `${e.title} ${e.sub} ${e.group} ${e.tag} ${e.keywords || ''}`.toLowerCase().includes(qLower);
        }

        function renderCmdList() {
            const q = (cmdInput.value || '').trim().toLowerCase();
            cmdMatches = CMD_ENTRIES.filter(e => entryMatches(e, q)).slice(0, 18);
            cmdSelected = Math.max(0, Math.min(cmdSelected, Math.max(0, cmdMatches.length - 1)));

            if (!cmdMatches.length) {
                cmdList.innerHTML = `<div class="cwb-empty-state">No matches for &ldquo;${q.replace(/</g, '&lt;')}&rdquo;</div>`;
                return;
            }
            let lastGroup = '';
            cmdList.innerHTML = cmdMatches.map((m, idx) => {
                const grpHead = m.group !== lastGroup ? `<div class="cmd-group-label">${m.group}</div>` : '';
                lastGroup = m.group;
                return `${grpHead}<button class="cmd-item${idx === cmdSelected ? ' is-selected' : ''}" data-cidx="${idx}" role="option" aria-selected="${idx === cmdSelected ? 'true' : 'false'}" type="button">
                    <span class="cmd-item-left">
                        <span class="cmd-item-icon"><i class="fas ${m.icon}"></i></span>
                        <span class="cmd-item-text">
                            <span class="cmd-item-title">${m.title}</span>
                            <span class="cmd-item-sub">${m.sub}</span>
                        </span>
                    </span>
                    <span class="cmd-item-tag">${m.tag}</span>
                </button>`;
            }).join('');
        }

        function openCmdPalette(preset = '') {
            cmdBackdrop.hidden = false;
            cmdBackdrop.setAttribute('aria-hidden', 'false');
            cmdInput.value = typeof preset === 'string' ? preset : '';
            cmdSelected = 0;
            renderCmdList();
            requestAnimationFrame(() => cmdInput.focus());
        }

        function resolveSkillQuery(raw) {
            const noParens = raw.replace(/\s*\(.*?\)/g, '').trim();
            const parts = noParens.split(/[/&,]+/).map(s => s.replace(/\+/g, '').trim()).filter(Boolean);
            const candidates = [];
            parts.forEach(p => {
                const noVer = p.replace(/\s+v?\d+(?:\.\d+)*$/i, '').trim();
                if (noVer) candidates.push(noVer);
                candidates.push(p);
                const firstWord = p.split(/\s+/)[0];
                if (firstWord && firstWord.length >= 2) candidates.push(firstWord);
                const stem = p.replace(/\d+$/g, '').trim();
                if (stem && stem.length >= 3) candidates.push(stem);
            });
            const unique = [...new Set(candidates)];
            for (const c of unique) {
                if (CMD_ENTRIES.some(e => e.group !== 'Technical Stack' && entryMatches(e, c.toLowerCase()))) return c;
            }
            for (const c of unique) {
                if (CMD_ENTRIES.some(e => entryMatches(e, c.toLowerCase()))) return c;
            }
            return unique[0] || raw;
        }

        function closeCmdPalette() {
            cmdBackdrop.hidden = true;
            cmdBackdrop.setAttribute('aria-hidden', 'true');
        }

        function execCmd(idx) {
            const item = cmdMatches[idx];
            closeCmdPalette();
            if (item && item.run) item.run();
        }

        if (cmdOpenBtn) cmdOpenBtn.addEventListener('click', () => openCmdPalette(''));
        if (heroCmdBtn) heroCmdBtn.addEventListener('click', () => openCmdPalette(''));
        window.__openSkillSearch = (label) => openCmdPalette(resolveSkillQuery(String(label || '')));

        document.querySelectorAll('#skills .skill-tags span').forEach(tag => {
            tag.tabIndex = 0;
            tag.setAttribute('role', 'button');
            tag.style.cursor = 'pointer';
            const cleanText = tag.textContent.replace(/\s+/g, ' ').trim();
            tag.title = `Inspect shipped systems built with ${cleanText}`;
            const triggerSkillSearch = () => openCmdPalette(resolveSkillQuery(cleanText));
            tag.addEventListener('click', triggerSkillSearch);
            tag.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerSkillSearch();
                }
            });
        });
        cmdBackdrop.addEventListener('click', (e) => {
            if (e.target === cmdBackdrop) closeCmdPalette();
        });
        cmdList.addEventListener('click', (e) => {
            const btn = e.target.closest('.cmd-item[data-cidx]');
            if (btn) execCmd(Number(btn.dataset.cidx) || 0);
        });
        cmdInput.addEventListener('input', () => {
            cmdSelected = 0;
            renderCmdList();
        });

        window.addEventListener('keydown', (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                if (cmdBackdrop.hidden) openCmdPalette();
                else closeCmdPalette();
                return;
            }
            if (cmdBackdrop.hidden) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                closeCmdPalette();
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (cmdMatches.length) {
                    cmdSelected = (cmdSelected + 1) % cmdMatches.length;
                    renderCmdList();
                    cmdList.querySelector('.cmd-item.is-selected')?.scrollIntoView({ block: 'nearest' });
                }
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (cmdMatches.length) {
                    cmdSelected = (cmdSelected - 1 + cmdMatches.length) % cmdMatches.length;
                    renderCmdList();
                    cmdList.querySelector('.cmd-item.is-selected')?.scrollIntoView({ block: 'nearest' });
                }
            } else if (e.key === 'Enter') {
                e.preventDefault();
                execCmd(cmdSelected);
            }
        });
    }

    // ─── Canvas Background (Pointer-Reactive Constellation) ────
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
            if (mouseX > 0 && mouseY > 0) {
                const mdx = this.x - mouseX;
                const mdy = this.y - mouseY;
                const md = Math.hypot(mdx, mdy);
                if (md > 4 && md < 120) {
                    this.x += (mdx / md) * 0.35;
                    this.y += (mdy / md) * 0.35;
                }
            }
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
            if (mouseX > 0 && mouseY > 0) {
                const md = Math.hypot(particles[i].x - mouseX, particles[i].y - mouseY);
                if (md < 165) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(mouseX, mouseY);
                    ctx.strokeStyle = `rgba(229, 169, 76, ${(0.14 * (1 - md / 165)).toFixed(3)})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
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

    // ─── Kinetic Physics & Volumetric Aura Skill Reactor Engine ──
    (function initSkillsReactor() {
        const cardEl = document.getElementById('skillsCinemaCard');
        const arena = document.getElementById('skillsArena');
        const bgCanvas = document.getElementById('skillsOrbCanvas');
        const layer = document.getElementById('skillsPhysicsLayer');
        const domBtns = [...document.querySelectorAll('#skillsDomainTabs .sk-dom-btn')];
        const physBtns = [...document.querySelectorAll('.sk-morph-btn[data-sk-physics]')];
        const pulseBtn = document.getElementById('skPulseBtn');
        const redropBtn = document.getElementById('skRedropBtn');
        const mqFwd = document.getElementById('skillsMqFwd');
        const mqRev = document.getElementById('skillsMqRev');

        if (!cardEl || !arena || !bgCanvas || !layer || isPdfMode) return;
        const bctx = bgCanvas.getContext('2d');
        if (!bctx) return;

        const CAT_ICONS = [
            'fa-code', 'fa-wand-magic-sparkles', 'fa-diagram-project', 'fa-eye',
            'fa-brain', 'fa-robot', 'fa-server', 'fa-database',
            'fa-cloud', 'fa-shield-halved', 'fa-list-check'
        ];
        const DOMAIN_GROUPS = {
            flagship: 'flagship',
            ai: [1, 4],
            automation: [2],
            vision: [3, 5],
            backend: [0, 6, 7],
            cloud: [8, 9, 10]
        };
        const FLAGSHIP_LABELS = [
            'Python 3.12+ (Primary)', 'PyTorch', 'FastAPI (Python 3.12 ASGI)',
            'Qwen2.5-7B', 'LangGraph', 'Claude 3.5 Sonnet', 'Gemini 2.5 Pro',
            'Agentic RAG', 'NetSuite SuiteQL', 'PostgreSQL 18', 'Redis Streaming Mirror',
            'Google Cloud Run', 'Docker & Multi-Stage', 'ROS / ROS2', 'Zero-Shot CLIP',
            'WhisperX Large-v3', 'OpenCV', 'Celery & Celery Beat', 'Zero-Trust Architecture',
            'React', 'N8N (Self-Hosted & Cloud)', 'XGBoost', 'TypeScript', 'AsyncIO'
        ];

        let bodies = [];
        let sparks = [];
        let waves = [];
        let activeDomain = 'flagship';
        let physicsMode = 'gravity';
        let aw = 900, ah = 495, dpr = 1;
        let ptrInside = false, ptrX = 450, ptrY = 260, ptrPrevX = 450, ptrPrevY = 260;
        let ptrVx = 0, ptrVy = 0;
        let grabBody = null, grabOffsetX = 0, grabOffsetY = 0, grabStartX = 0, grabStartY = 0;
        let hoveredBody = null;
        let timePhase = 0, isVisible = true, rafId = 0;
        const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function shortSkill(txt) {
            return txt
                .replace(/\s*\(Self-Hosted & Cloud\)/g, '')
                .replace(/\s*\(Primary\)/g, '')
                .replace(/\s*\(Python 3\.12 ASGI\)/g, '')
                .replace(/Variance-Smoothed Naive Bayes/g, 'Naive Bayes')
                .replace(/9:16 Vertical Reel Compositing/g, 'Vertical Reel VFX')
                .replace(/Google Cloud Build \(CI\/CD\)/g, 'Cloud Build CI/CD')
                .trim();
        }

        function readSkillsFromDOM() {
            const isNT = document.body.classList.contains('nt-mode');
            const wrapper = document.querySelector(isNT ? '#skills .skills-wrapper.nt-only' : '#skills .skills-wrapper.tech-only');
            const cats = wrapper ? [...wrapper.querySelectorAll(':scope > .skill-category')] : [];
            return cats.map((el, cIdx) => {
                const spans = [...el.querySelectorAll('.skill-tags span')];
                return spans.map(sp => {
                    const raw = sp.textContent.replace(/\s+/g, ' ').trim();
                    const featured = Boolean(sp.getAttribute('style') && sp.getAttribute('style').includes('font-weight'));
                    return {
                        raw,
                        label: isNT ? (raw.length > 34 ? `${raw.slice(0, 31)}…` : raw) : shortSkill(raw),
                        icon: CAT_ICONS[cIdx % CAT_ICONS.length],
                        catIdx: cIdx,
                        featured
                    };
                });
            });
        }

        function populateMarquees(cats) {
            if (!mqFwd || !mqRev) return;
            const flat = cats.flat();
            const half = Math.ceil(flat.length / 2);
            const rowA = flat.slice(0, half);
            const rowB = flat.slice(half);
            const mkHtml = (arr) => arr.concat(arr).map(s =>
                `<button class="sk-mq-item" data-sraw="${s.raw.replace(/"/g, '&quot;')}" type="button"><span class="sk-mq-dot"></span>${s.label}</button>`
            ).join('');
            mqFwd.innerHTML = mkHtml(rowA);
            mqRev.innerHTML = mkHtml(rowB);
        }

        function spawnSparks(x, y, count = 8, speed = 4.2) {
            for (let i = 0; i < count; i++) {
                const ang = Math.random() * Math.PI * 2;
                const sp = (0.35 + Math.random() * 0.85) * speed;
                sparks.push({
                    x, y,
                    vx: Math.cos(ang) * sp,
                    vy: Math.sin(ang) * sp - 0.6,
                    life: 1,
                    decay: 0.024 + Math.random() * 0.022,
                    r: 1.5 + Math.random() * 2.2
                });
            }
            if (sparks.length > 140) sparks.splice(0, sparks.length - 140);
        }

        function spawnShockwave(x, y) {
            waves.push({ x, y, r: 12, maxR: Math.max(aw, ah) * 0.72, alpha: 0.85 });
            spawnSparks(x, y, 22, 6.2);
            bodies.forEach(b => {
                const dx = b.x - x, dy = b.y - y;
                const d = Math.max(24, Math.hypot(dx, dy));
                const imp = Math.min(22, 2400 / (d + 35));
                b.vx += (dx / d) * imp;
                b.vy += (dy / d) * imp - 4.5;
                b.vang += (Math.random() - 0.5) * 0.14;
            });
        }

        function spawnArena(domainKey = activeDomain) {
            activeDomain = domainKey;
            const cats = readSkillsFromDOM();
            populateMarquees(cats);
            const isNT = document.body.classList.contains('nt-mode');

            let selected = [];
            if (isNT) {
                selected = cats.flat().slice(0, 22);
            } else if (domainKey === 'flagship') {
                const all = cats.flat();
                selected = FLAGSHIP_LABELS.map(lbl => all.find(s => s.raw === lbl)).filter(Boolean);
                if (!selected.length) selected = all.slice(0, 22);
            } else {
                const idxs = DOMAIN_GROUPS[domainKey] || [0, 1];
                selected = idxs.flatMap(idx => cats[idx] || []);
            }

            // Cap mobile count gently so chamber never crowds on 390px viewports
            const maxPills = aw < 620 ? 12 : 24;
            selected = selected.slice(0, maxPills);

            const rect = arena.getBoundingClientRect();
            aw = Math.max(300, Math.round(rect.width));
            ah = Math.max(300, Math.round(rect.height));

            layer.innerHTML = '';
            bodies = [];
            grabBody = null;
            hoveredBody = null;

            const cols = Math.max(2, Math.floor((aw - 40) / 170));
            selected.forEach((sk, idx) => {
                const el = document.createElement('button');
                el.type = 'button';
                const variant = sk.featured ? ' is-brass' : (idx % 5 === 2 ? ' is-alabaster' : '');
                el.className = `sk-phys-pill${variant}`;
                el.innerHTML = `<i class="fas ${sk.icon}"></i><span>${sk.label}</span>`;
                el.title = `Grab to fling · Click to search ${sk.raw}`;
                layer.appendChild(el);

                const w = el.offsetWidth || 120;
                const h = el.offsetHeight || 40;
                const col = idx % cols;
                const row = Math.floor(idx / cols);
                const x = Math.max(w * 0.55, Math.min(aw - w * 0.55, ((col + 0.5) / cols) * (aw - 40) + 20 + (Math.random() - 0.5) * 32));
                const y = physicsMode === 'zerog'
                    ? (ah * 0.2 + ((row % 4) / 4) * ah * 0.65)
                    : (35 + row * 48 + Math.random() * 20);

                const body = {
                    el,
                    raw: sk.raw,
                    label: sk.label,
                    catIdx: sk.catIdx,
                    w, h,
                    r: h * 0.49,
                    axisOffset: Math.max(0, (w - h) * 0.46),
                    x, y,
                    vx: (Math.random() - 0.5) * 3.5,
                    vy: (Math.random() - 0.5) * 1.5,
                    ang: (Math.random() - 0.5) * 0.35,
                    vang: (Math.random() - 0.5) * 0.03,
                    phase: idx * 0.65
                };
                bodies.push(body);

                el.addEventListener('pointerenter', () => { hoveredBody = body; });
                el.addEventListener('pointerleave', () => { if (hoveredBody === body) hoveredBody = null; });
                el.addEventListener('pointerdown', (e) => {
                    e.stopPropagation();
                    const ar = arena.getBoundingClientRect();
                    grabBody = body;
                    grabBody.moved = false;
                    body.el.classList.add('is-grabbed');
                    grabStartX = e.clientX;
                    grabStartY = e.clientY;
                    grabOffsetX = (e.clientX - ar.left) - body.x;
                    grabOffsetY = (e.clientY - ar.top) - body.y;
                });
                el.addEventListener('click', (e) => {
                    if (body.moved) {
                        body.moved = false;
                        return;
                    }
                    if (window.__openSkillSearch) window.__openSkillSearch(body.raw);
                });
                el.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (window.__openSkillSearch) window.__openSkillSearch(body.raw);
                    }
                });
            });

            renderAll();
        }

        function resolveCapsuleCollisions() {
            const restit = physicsMode === 'gravity' ? 0.34 : 0.72;
            for (let iter = 0; iter < 3; iter++) {
                for (let i = 0; i < bodies.length; i++) {
                    const a = bodies[i];
                    const ca = Math.cos(a.ang), sa = Math.sin(a.ang);
                    const sA = a.w > 138 ? [-1, -0.5, 0, 0.5, 1] : [-1, 0, 1];
                    for (let j = i + 1; j < bodies.length; j++) {
                        const b = bodies[j];
                        const dxFast = b.x - a.x, dyFast = b.y - a.y;
                        const maxReach = a.w * 0.56 + b.w * 0.56;
                        if (Math.abs(dxFast) > maxReach || Math.abs(dyFast) > maxReach) continue;

                        const cb = Math.cos(b.ang), sb = Math.sin(b.ang);
                        const sB = b.w > 138 ? [-1, -0.5, 0, 0.5, 1] : [-1, 0, 1];
                        for (let ii = 0; ii < sA.length; ii++) {
                            const si = sA[ii];
                            const ax = a.x + ca * a.axisOffset * si;
                            const ay = a.y + sa * a.axisOffset * si;
                            for (let jj = 0; jj < sB.length; jj++) {
                                const sj = sB[jj];
                                const bx = b.x + cb * b.axisOffset * sj;
                                const by = b.y + sb * b.axisOffset * sj;
                                const dx = bx - ax, dy = by - ay;
                                const minD = a.r + b.r;
                                const distSq = dx * dx + dy * dy;
                                if (distSq > 0.001 && distSq < minD * minD) {
                                    const dist = Math.sqrt(distSq);
                                    const nx = dx / dist, ny = dy / dist;
                                    const pen = minD - dist;

                                    if (a !== grabBody && b !== grabBody) {
                                        const corr = pen * 0.42;
                                        a.x -= nx * corr; a.y -= ny * corr;
                                        b.x += nx * corr; b.y += ny * corr;
                                    } else if (a === grabBody) {
                                        b.x += nx * pen * 0.82; b.y += ny * pen * 0.82;
                                    } else {
                                        a.x -= nx * pen * 0.82; a.y -= ny * pen * 0.82;
                                    }

                                    const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
                                    const relN = rvx * nx + rvy * ny;
                                    if (relN < 0) {
                                        const jImp = -(1 + restit) * relN * 0.5;
                                        const ix = jImp * nx, iy = jImp * ny;
                                        if (a !== grabBody) {
                                            a.vx -= ix; a.vy -= iy;
                                            a.vang -= ((ax - a.x) * iy - (ay - a.y) * ix) * 0.00018;
                                        }
                                        if (b !== grabBody) {
                                            b.vx += ix; b.vy += iy;
                                            b.vang += ((bx - b.x) * iy - (by - b.y) * ix) * 0.00018;
                                        }
                                        if (Math.abs(relN) > 5.5 && iter === 0) {
                                            spawnSparks((ax + bx) * 0.5, (ay + by) * 0.5, 4, 2.8);
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        function stepPhysics() {
            timePhase += 0.02;
            const vortexCx = ptrInside ? ptrX : aw * 0.5;
            const vortexCy = ptrInside ? ptrY : ah * 0.5;

            for (let i = 0; i < bodies.length; i++) {
                const b = bodies[i];
                if (b === grabBody) {
                    const tx = ptrX - grabOffsetX;
                    const ty = ptrY - grabOffsetY;
                    b.vx = (tx - b.x) * 0.55;
                    b.vy = (ty - b.y) * 0.55;
                    b.x = tx;
                    b.y = ty;
                    b.vang *= 0.82;
                    continue;
                }

                if (physicsMode === 'gravity') {
                    b.vy += 0.44;
                    if (ptrInside && !grabBody) {
                        const dx = b.x - ptrX, dy = b.y - ptrY;
                        const d = Math.hypot(dx, dy);
                        if (d > 4 && d < 125) {
                            const push = (1 - d / 125) * 1.45;
                            b.vx += (dx / d) * push + ptrVx * 0.08;
                            b.vy += (dy / d) * push + ptrVy * 0.08;
                            b.vang += (Math.random() - 0.5) * 0.008;
                        }
                    }
                    b.vx *= 0.986;
                    b.vy *= 0.988;
                    b.ang *= 0.992;
                } else if (physicsMode === 'zerog') {
                    b.vx += Math.sin(timePhase + b.phase) * 0.014;
                    b.vy += Math.cos(timePhase * 0.8 + b.phase) * 0.014;
                    // Soft center containment
                    b.vx += (aw * 0.5 - b.x) * 0.00018;
                    b.vy += (ah * 0.5 - b.y) * 0.00018;
                    if (ptrInside && !grabBody) {
                        const dx = b.x - ptrX, dy = b.y - ptrY;
                        const d = Math.hypot(dx, dy);
                        if (d > 4 && d < 150) {
                            const f = (1 - d / 150) * 0.95;
                            b.vx += (dx / d) * f + ptrVx * 0.06;
                            b.vy += (dy / d) * f + ptrVy * 0.06;
                        }
                    }
                    b.vx *= 0.991;
                    b.vy *= 0.991;
                } else {
                    // Swirling gravitational Vortex accretion field
                    const dx = vortexCx - b.x, dy = vortexCy - b.y;
                    const d = Math.max(30, Math.hypot(dx, dy));
                    const pull = 0.036;
                    const tang = 0.34;
                    b.vx += (dx / d) * pull * Math.min(20, d * 0.08) + (-dy / d) * tang;
                    b.vy += (dy / d) * pull * Math.min(20, d * 0.08) + (dx / d) * tang;
                    b.vx *= 0.945;
                    b.vy *= 0.945;
                }

                b.x += b.vx;
                b.y += b.vy;
                b.vang *= 0.93;
                b.ang = Math.max(-0.85, Math.min(0.85, b.ang + b.vang));

                // Arena bounds with capsule edge clearance
                const halfSpanX = Math.max(b.r, Math.abs(Math.cos(b.ang)) * (b.w * 0.5) + Math.abs(Math.sin(b.ang)) * b.r);
                const halfSpanY = Math.max(b.r, Math.abs(Math.sin(b.ang)) * (b.w * 0.5) + Math.abs(Math.cos(b.ang)) * b.r);
                const wallBounce = physicsMode === 'gravity' ? 0.36 : 0.72;

                if (b.x - halfSpanX < 10) {
                    b.x = 10 + halfSpanX;
                    b.vx = Math.abs(b.vx) * wallBounce;
                } else if (b.x + halfSpanX > aw - 10) {
                    b.x = aw - 10 - halfSpanX;
                    b.vx = -Math.abs(b.vx) * wallBounce;
                }
                if (b.y - halfSpanY < 10) {
                    b.y = 10 + halfSpanY;
                    b.vy = Math.abs(b.vy) * wallBounce;
                } else if (b.y + halfSpanY > ah - 10) {
                    b.y = ah - 10 - halfSpanY;
                    b.vy = -Math.abs(b.vy) * wallBounce;
                    b.vx *= 0.92;
                    b.ang *= 0.94;
                }
            }

            resolveCapsuleCollisions();
            ptrVx *= 0.8;
            ptrVy *= 0.8;
        }

        function resizeCanvas() {
            const r = arena.getBoundingClientRect();
            if (r.width < 10 || r.height < 10) return;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            aw = Math.round(r.width);
            ah = Math.round(r.height);
            bgCanvas.width = Math.round(aw * dpr);
            bgCanvas.height = Math.round(ah * dpr);
            bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function drawBackdropAndEffects() {
            bctx.clearRect(0, 0, aw, ah);

            // 1. Volumetric Liquid Brass & Platinum Aura Waves
            for (let w = 0; w < 3; w++) {
                bctx.beginPath();
                const baseY = ah * (0.52 + w * 0.14);
                const amp = 24 + w * 11;
                const freq = 0.0042 + w * 0.0014;
                const speed = timePhase * (0.75 + w * 0.25);
                for (let x = 0; x <= aw; x += 24) {
                    const y = baseY + Math.sin(x * freq + speed) * amp + Math.cos(x * freq * 0.6 - speed * 0.7) * (amp * 0.45);
                    if (x === 0) bctx.moveTo(x, y);
                    else bctx.lineTo(x, y);
                }
                bctx.strokeStyle = w === 1
                    ? 'rgba(229, 169, 76, 0.16)'
                    : 'rgba(255, 255, 255, 0.055)';
                bctx.lineWidth = w === 1 ? 1.5 : 1;
                bctx.stroke();
            }

            // 2. Concentric Orbital Aura Rings in Vortex / Hover Core
            const ringCx = (physicsMode === 'vortex' || ptrInside) ? ptrX : aw * 0.5;
            const ringCy = (physicsMode === 'vortex' || ptrInside) ? ptrY : ah * 0.5;
            if (physicsMode === 'vortex' || ptrInside) {
                for (let rIdx = 1; rIdx <= 3; rIdx++) {
                    const rad = rIdx * 42 + Math.sin(timePhase * 2 + rIdx) * 5;
                    bctx.beginPath();
                    bctx.arc(ringCx, ringCy, rad, timePhase * (rIdx % 2 ? 0.6 : -0.5), timePhase * (rIdx % 2 ? 0.6 : -0.5) + Math.PI * 1.45);
                    bctx.strokeStyle = physicsMode === 'vortex'
                        ? `rgba(229, 169, 76, ${(0.34 - rIdx * 0.08).toFixed(2)})`
                        : `rgba(229, 169, 76, ${(0.16 - rIdx * 0.04).toFixed(2)})`;
                    bctx.lineWidth = 1.1;
                    bctx.stroke();
                }
            }

            // 3. Neural Constellation Links snapping dynamically from hovered or grabbed pill to nearest neighbors
            const focusBody = grabBody || hoveredBody;
            if (focusBody) {
                const nearest = bodies
                    .filter(o => o !== focusBody)
                    .map(o => ({ b: o, d: Math.hypot(o.x - focusBody.x, o.y - focusBody.y) }))
                    .sort((u, v) => u.d - v.d)
                    .slice(0, 6);
                nearest.forEach(({ b, d }) => {
                    const alpha = Math.max(0.08, Math.min(0.45, 1 - d / 420));
                    bctx.beginPath();
                    bctx.moveTo(focusBody.x, focusBody.y);
                    bctx.quadraticCurveTo((focusBody.x + b.x) * 0.5, (focusBody.y + b.y) * 0.5 - 24, b.x, b.y);
                    bctx.strokeStyle = `rgba(229, 169, 76, ${alpha.toFixed(3)})`;
                    bctx.lineWidth = 1.25;
                    bctx.stroke();
                });
            }

            // 4. Expanding Shockwave Ripples
            for (let i = waves.length - 1; i >= 0; i--) {
                const wv = waves[i];
                wv.r += 11;
                wv.alpha *= 0.93;
                if (wv.r > wv.maxR || wv.alpha < 0.02) {
                    waves.splice(i, 1);
                    continue;
                }
                bctx.beginPath();
                bctx.arc(wv.x, wv.y, wv.r, 0, Math.PI * 2);
                bctx.strokeStyle = `rgba(229, 169, 76, ${wv.alpha.toFixed(3)})`;
                bctx.lineWidth = 2;
                bctx.stroke();
            }

            // 5. Collision & Kinetic Sparks
            for (let i = sparks.length - 1; i >= 0; i--) {
                const sp = sparks[i];
                sp.x += sp.vx;
                sp.y += sp.vy;
                sp.vy += 0.09;
                sp.life -= sp.decay;
                if (sp.life <= 0) {
                    sparks.splice(i, 1);
                    continue;
                }
                bctx.beginPath();
                bctx.arc(sp.x, sp.y, sp.r * sp.life, 0, Math.PI * 2);
                bctx.fillStyle = `rgba(244, 210, 153, ${sp.life.toFixed(2)})`;
                bctx.fill();
            }
        }

        function renderAll() {
            drawBackdropAndEffects();
            for (let i = 0; i < bodies.length; i++) {
                const b = bodies[i];
                const tx = (b.x - b.w * 0.5).toFixed(1);
                const ty = (b.y - b.h * 0.5).toFixed(1);
                b.el.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${b.ang.toFixed(3)}rad)`;
            }
        }

        function tick() {
            if (!isVisible || reducedMotion) {
                rafId = 0;
                return;
            }
            stepPhysics();
            renderAll();
            rafId = requestAnimationFrame(tick);
        }

        function startLoop() {
            if (!rafId && !reducedMotion && isVisible) {
                rafId = requestAnimationFrame(tick);
            }
        }

        arena.addEventListener('pointermove', (e) => {
            const r = arena.getBoundingClientRect();
            ptrInside = true;
            ptrX = e.clientX - r.left;
            ptrY = e.clientY - r.top;
            ptrVx = ptrX - ptrPrevX;
            ptrVy = ptrY - ptrPrevY;
            ptrPrevX = ptrX;
            ptrPrevY = ptrY;
            arena.style.setProperty('--mx', `${ptrX.toFixed(0)}px`);
            arena.style.setProperty('--my', `${ptrY.toFixed(0)}px`);
        });
        window.addEventListener('pointermove', (e) => {
            if (!grabBody) return;
            const r = arena.getBoundingClientRect();
            ptrX = e.clientX - r.left;
            ptrY = e.clientY - r.top;
            if (Math.hypot(e.clientX - grabStartX, e.clientY - grabStartY) >= 6) {
                grabBody.moved = true;
            }
        });
        window.addEventListener('pointerup', () => {
            if (!grabBody) return;
            grabBody.el.classList.remove('is-grabbed');
            grabBody = null;
        });
        arena.addEventListener('pointerleave', () => {
            ptrInside = false;
        });

        domBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const dom = btn.dataset.skDom || 'flagship';
                domBtns.forEach(b => {
                    const act = b === btn;
                    b.classList.toggle('is-active', act);
                    b.setAttribute('aria-selected', act ? 'true' : 'false');
                });
                spawnArena(dom);
            });
        });

        physBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.dataset.skPhysics || 'gravity';
                const prev = physicsMode;
                physicsMode = mode;
                physBtns.forEach(b => {
                    const act = b === btn;
                    b.classList.toggle('is-active', act);
                    b.setAttribute('aria-selected', act ? 'true' : 'false');
                });
                if (prev === 'vortex' && mode !== 'vortex') {
                    spawnShockwave(aw * 0.5, ah * 0.5);
                } else if (mode === 'zerog') {
                    bodies.forEach(b => {
                        b.vy -= 2 + Math.random() * 2.5;
                        b.vx += (Math.random() - 0.5) * 3;
                    });
                }
            });
        });

        if (pulseBtn) {
            pulseBtn.addEventListener('click', () => spawnShockwave(aw * 0.5, ah * 0.5));
        }
        if (redropBtn) {
            redropBtn.addEventListener('click', () => spawnArena(activeDomain));
        }

        [mqFwd, mqRev].forEach(track => {
            if (!track) return;
            track.addEventListener('click', (e) => {
                const btn = e.target.closest('.sk-mq-item[data-sraw]');
                if (btn && window.__openSkillSearch) window.__openSkillSearch(btn.dataset.sraw || '');
            });
        });

        if ('ResizeObserver' in window) {
            new ResizeObserver(() => {
                const prevW = aw;
                resizeCanvas();
                if (Math.abs(aw - prevW) > 36) spawnArena(activeDomain);
                else renderAll();
            }).observe(arena);
        }

        if ('IntersectionObserver' in window) {
            new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    isVisible = entry.isIntersecting;
                    if (isVisible) startLoop();
                });
            }, { threshold: 0.05 }).observe(cardEl);
        }

        document.addEventListener('portfolioViewModeChange', () => spawnArena(activeDomain));
        resizeCanvas();
        spawnArena('flagship');
        startLoop();
    })();

    // ─── Peer-Reviewed Research Monograph Workbench & 5D Lab Theater ──
    (function initResearchWorkbench() {
        const section = document.getElementById('research');
        const resTrack = document.getElementById('researchTrack');
        const resPin = document.getElementById('researchPin');
        const workbench = document.getElementById('researchWorkbench');
        const sourceGrid = document.getElementById('researchSourceGrid');
        const stripEl = document.getElementById('resSelectorStrip');
        const counterEl = document.getElementById('resCounter');
        const counterNtEl = document.getElementById('resCounterNt');
        const scrollFillEl = document.getElementById('resScrollFill');
        const statusEl = document.getElementById('resStatusBadge');
        const venueEl = document.getElementById('resVenueCode');
        const titleEl = document.getElementById('resPaperTitle');
        const authorsEl = document.getElementById('resAuthors');
        const kpiEl = document.getElementById('resKpiGrid');
        const abstractEl = document.getElementById('resAbstract');
        const thumbsEl = document.getElementById('resThumbsGrid');
        const tagsEl = document.getElementById('resTagsRow');
        const actionsEl = document.getElementById('resActionsRow');
        const citeDrawerEl = document.getElementById('resCiteDrawer');
        const manifoldHost = document.getElementById('resManifoldHost');
        const plateViewer = document.getElementById('resPlateViewer');
        const plateImg = document.getElementById('resPlateImg');
        const plateCap = document.getElementById('resPlateCap');
        const plateIdxEl = document.getElementById('resPlateIdx');
        const plateZoomBtn = document.getElementById('resPlateZoomBtn');
        const platePrevBtn = document.getElementById('resPlatePrev');
        const plateNextBtn = document.getElementById('resPlateNext');
        const specTabsEl = document.getElementById('resSpecTabs');
        const lensBtns = [...document.querySelectorAll('.res-lens-btn[data-res-lens]')];
        const prevStudyBtn = document.getElementById('resPrevBtn');
        const nextStudyBtn = document.getElementById('resNextBtn');

        if (!section || !workbench || !sourceGrid || isPdfMode) return;

        const cards = [...sourceGrid.querySelectorAll('.research-card')];
        if (!cards.length) return;

        const RES_CITATIONS = {
            'unsw-nids-429': {
                bibtex: `@article{akram2026anova_nids,\n  author  = {Akram, Muhammad Usman and Tariq, Ahsan and Shah, Reehan Ali and Akram, Aqsa},\n  title   = {ANOVA F-Test Feature Selection for Machine Learning-Based Network Intrusion Detection on the UNSW-NB15 Dataset},\n  journal = {Journal of Independent Studies and Research Computing (JISRC - SZABIST)},\n  note    = {Accepted / In Production, Submission ID: \\#429}\n}`,
                apa: `Akram, M. U., Tariq, A.*, Shah, R. A., & Akram, A. ANOVA F-Test Feature Selection for Machine Learning-Based Network Intrusion Detection on the UNSW-NB15 Dataset. Journal of Independent Studies and Research Computing (JISRC - SZABIST) [Accepted — In Production, Submission ID: #429].`
            },
            'trust-gate-460': {
                bibtex: `@article{tariq2026trust_gate,\n  author  = {Tariq, Ahsan},\n  title   = {Trust as a Gate, Not a Weight: Robust Federated Aggregation for Safety-Critical Perception under Natural Heterogeneity},\n  journal = {Journal of Independent Studies and Research Computing (JISRC - SZABIST)},\n  note    = {Submitted / Under Active Review, Submission ID: \\#460}\n}`,
                apa: `Tariq, A. et al. Trust as a Gate, Not a Weight: Robust Federated Aggregation for Safety-Critical Perception under Natural Heterogeneity. Journal of Independent Studies and Research Computing (JISRC - SZABIST) [Under Active Review, Submission ID: #460].`
            },
            'ranbval-secrets-449': {
                bibtex: `@article{tariq2026ranbval_secrets,\n  author  = {Tariq, Ahsan},\n  title   = {Ranbval Secret Manager: Replacing Plaintext .env Files with Encrypted, Repository-Bound, and Zero-Knowledge Security},\n  journal = {Journal of Independent Studies and Research Computing (JISRC - SZABIST)},\n  url     = {https://pypi.org/project/ranbval-sdk/},\n  note    = {Submission ID: \\#449; ranbval-sdk PyPI v4.4.0 / npm v0.15.0 (33,500+ Downloads)}\n}`,
                apa: `Tariq, A. et al. Ranbval Secret Manager: Replacing Plaintext .env Files with Encrypted, Repository-Bound, and Zero-Knowledge Security. Journal of Independent Studies and Research Computing (JISRC - SZABIST) [Submission ID: #449; Package ranbval-sdk PyPI v4.4.0 / npm v0.15.0].`
            },
            'mvtec-benchmark-study': {
                bibtex: `@misc{tariq2026mvtec_paradigms,\n  author = {Tariq, Ahsan},\n  title  = {Three Paradigms, One Benchmark: A Negative-Result Study of Zero-Shot CLIP, Supervised FPN-Attention and Autoencoder-Based Defect Localisation on MVTec AD},\n  note   = {Empirical Computer Vision Benchmark Study (15 Industrial Defect Categories)}\n}`,
                apa: `Tariq, A. et al. Three Paradigms, One Benchmark: A Negative-Result Study of Zero-Shot CLIP, Supervised FPN-Attention and Autoencoder-Based Defect Localisation on MVTec AD. Empirical Benchmark Study across 15 MVTec AD Categories.`
            },
            'frnn-emotion-pypi': {
                bibtex: `@software{tariq2024frnn_emotion,\n  author  = {Tariq, Ahsan},\n  title   = {Fuzzy Rough Nearest Neighbours Approaches for Emotion Detection in Tweets & PyPI Package (emotion-analysis)},\n  version = {0.1.6},\n  url     = {https://pypi.org/project/emotion-analysis/},\n  note    = {8,100+ PyPI Downloads; BERT/RoBERTa + FRNN on SemEval Benchmark}\n}`,
                apa: `Tariq, A. et al. Fuzzy Rough Nearest Neighbours Approaches for Emotion Detection in Tweets & PyPI Package (emotion-analysis v0.1.6). PyPI & SemEval Affective Benchmark. https://pypi.org/project/emotion-analysis/`
            },
            'isgc-zenodo-2024': {
                bibtex: `@article{tariq2024isgc,\n  author  = {Tariq, Ahsan and Akram, M. Usman and Tariq, Sundas and Saleem, Laiba and Asim, Muhammad},\n  title   = {ISGC — A Python Package For Summarizing University Student Examination Performance},\n  year    = {2024},\n  doi     = {10.5281/zenodo.12688032},\n  url     = {https://www.researchgate.net/publication/382074586_A_Python_Package_For_Summarizing_University_Student_Examination_Performance},\n  note    = {PyPI isgc v1.0.2 (12,700+ Downloads), Published 08-07-2024}\n}`,
                apa: `Tariq, A.*, Akram, M. U., Tariq, S., Saleem, L., & Asim, M. (2024, July 8). A Python Package For Summarizing University Student Examination Performance (isgc v1.0.2). Zenodo. https://doi.org/10.5281/zenodo.12688032`
            }
        };

        const studies = cards.map((c, idx) => {
            const rawKpis = (c.dataset.resKpis || '').split('|');
            const kpis = [];
            for (let k = 0; k + 1 < rawKpis.length; k += 2) {
                kpis.push({ val: rawKpis[k], lbl: rawKpis[k + 1] });
            }
            const specs = (c.dataset.resSpecs || '').split(',').filter(Boolean).map(pair => {
                const [key, label] = pair.split(':');
                return { key: (key || '').trim(), label: (label || key || '').trim() };
            });
            const statusNode = c.querySelector('.research-status');
            const plates = [...c.querySelectorAll('.research-figure-item')].map(item => {
                const img = item.querySelector('img');
                return {
                    src: img ? img.getAttribute('src') : '',
                    alt: img ? (img.getAttribute('alt') || '') : '',
                    caption: img ? (img.dataset.caption || '') : '',
                    shortCap: (item.querySelector('.fig-caption')?.textContent || '').trim(),
                    triggerEl: img
                };
            });
            return {
                idx,
                id: c.dataset.resId || '',
                authorsHtml: c.dataset.resAuthors || '',
                short: c.dataset.resShort || `Study 0${idx + 1}`,
                venue: c.dataset.resVenue || 'Research',
                statusHtml: statusNode ? statusNode.innerHTML : 'Monograph',
                isPublished: Boolean(statusNode && statusNode.classList.contains('status-published')),
                titleTech: (c.querySelector('h3.tech-only')?.textContent || '').replace(/\s+/g, ' ').trim(),
                titleNt: (c.querySelector('h3.nt-only')?.textContent || '').replace(/\s+/g, ' ').trim(),
                descTechHtml: c.querySelector('p.research-desc.tech-only')?.innerHTML || '',
                descNtHtml: c.querySelector('p.nt-only')?.innerHTML || '',
                kpis,
                specs,
                plates,
                tags: [...c.querySelectorAll('.research-tags span')].map(s => s.textContent.trim()),
                actionsHtml: c.querySelector('.research-actions')?.innerHTML || ''
            };
        });

        let curStudy = 0;
        let curLens = 'manifold';
        let curSpecIdx = 0;
        let curPlateIdx = 0;
        let curCiteOpen = false;
        let curCiteFmt = 'bibtex';

        section.classList.add('is-workbench-ready');

        function renderSelectorStrip() {
            if (!stripEl) return;
            stripEl.innerHTML = studies.map((st, i) => `
                <button aria-selected="${i === curStudy ? 'true' : 'false'}" class="res-tab-btn${i === curStudy ? ' is-active' : ''}" data-sidx="${i}" role="tab" type="button">
                    <span class="res-tab-meta"><span class="res-tab-dot${st.isPublished ? ' is-pub' : ''}"></span> ${String(i + 1).padStart(2, '0')} · ${st.venue}</span>
                    <span class="res-tab-title">${st.short}</span>
                </button>
            `).join('');
        }

        function mountActiveManifold() {
            const st = studies[curStudy];
            if (!st || !manifoldHost) return;
            const specObj = st.specs[curSpecIdx] || st.specs[0];
            if (!specObj) return;
            if (window.Research3DLab && typeof window.Research3DLab.mount === 'function') {
                window.Research3DLab.mount(manifoldHost, specObj.key, { fullSpan: true });
            }
        }

        function renderPlateStage() {
            const st = studies[curStudy];
            if (!st || !st.plates.length) return;
            curPlateIdx = ((curPlateIdx % st.plates.length) + st.plates.length) % st.plates.length;
            const pl = st.plates[curPlateIdx];
            if (plateImg) {
                plateImg.src = pl.src;
                plateImg.alt = pl.alt || pl.shortCap;
            }
            if (plateCap) plateCap.textContent = pl.caption || pl.shortCap;
            if (plateIdxEl) plateIdxEl.textContent = `Plate ${curPlateIdx + 1} / ${st.plates.length}`;
            thumbsEl?.querySelectorAll('.res-thumb-btn').forEach((btn, idx) => {
                btn.classList.toggle('is-active', idx === curPlateIdx);
            });
        }

        function setLens(nextLens) {
            curLens = nextLens === 'plates' ? 'plates' : 'manifold';
            lensBtns.forEach(b => {
                const act = b.dataset.resLens === curLens;
                b.classList.toggle('is-active', act);
                b.setAttribute('aria-selected', act ? 'true' : 'false');
            });
            if (manifoldHost) manifoldHost.hidden = curLens !== 'manifold';
            if (plateViewer) plateViewer.hidden = curLens !== 'plates';
            if (specTabsEl) specTabsEl.style.display = curLens === 'manifold' ? 'flex' : 'none';
            if (curLens === 'manifold') mountActiveManifold();
            else renderPlateStage();
        }

        function renderSpecTabs() {
            const st = studies[curStudy];
            if (!specTabsEl || !st) return;
            if (st.specs.length <= 1) {
                specTabsEl.innerHTML = '';
                return;
            }
            specTabsEl.innerHTML = st.specs.map((sp, i) =>
                `<button class="res-spec-btn${i === curSpecIdx ? ' is-active' : ''}" data-specidx="${i}" type="button">${sp.label}</button>`
            ).join('');
        }

        function renderCiteDrawer() {
            const st = studies[curStudy];
            const citeData = st ? RES_CITATIONS[st.id] : null;
            if (!citeDrawerEl) return;
            const toggleBtn = document.getElementById('resCiteToggleBtn');
            if (toggleBtn) toggleBtn.classList.toggle('is-active', curCiteOpen);
            if (!curCiteOpen || !citeData) {
                citeDrawerEl.hidden = true;
                return;
            }
            const text = citeData[curCiteFmt] || citeData.bibtex;
            const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            citeDrawerEl.innerHTML = `
                <div class="res-cite-head">
                    <div class="res-cite-tabs">
                        <button class="res-cite-fmt${curCiteFmt === 'bibtex' ? ' is-active' : ''}" data-res-fmt="bibtex" type="button">BibTeX</button>
                        <button class="res-cite-fmt${curCiteFmt === 'apa' ? ' is-active' : ''}" data-res-fmt="apa" type="button">APA</button>
                    </div>
                    <button class="res-cite-copy" id="resCiteCopyBtn" type="button"><i class="fas fa-copy"></i> Copy Citation</button>
                </div>
                <pre class="res-cite-pre">${escaped}</pre>
            `;
            citeDrawerEl.hidden = false;
        }

        function paintStudy() {
            const st = studies[curStudy];
            if (!st) return;
            const isNT = document.body.classList.contains('nt-mode');
            const cText = `${String(curStudy + 1).padStart(2, '0')} / ${String(studies.length).padStart(2, '0')}`;
            if (counterEl) counterEl.textContent = cText;
            if (counterNtEl) counterNtEl.textContent = cText;

            if (statusEl) {
                statusEl.innerHTML = st.statusHtml;
                statusEl.classList.toggle('is-published', st.isPublished);
            }
            if (venueEl) venueEl.textContent = st.venue;
            if (titleEl) titleEl.textContent = (isNT && st.titleNt) ? st.titleNt : st.titleTech;
            if (authorsEl) {
                authorsEl.innerHTML = st.authorsHtml;
                authorsEl.hidden = !st.authorsHtml;
            }
            if (abstractEl) abstractEl.innerHTML = (isNT && st.descNtHtml) ? st.descNtHtml : st.descTechHtml;

            if (kpiEl) {
                kpiEl.innerHTML = st.kpis.map(k =>
                    `<div class="res-kpi-cell"><span class="res-kpi-val">${k.val}</span><span class="res-kpi-lbl">${k.lbl}</span></div>`
                ).join('');
            }
            if (thumbsEl) {
                thumbsEl.innerHTML = st.plates.map((pl, idx) =>
                    `<button class="res-thumb-btn${idx === curPlateIdx ? ' is-active' : ''}" data-pidx="${idx}" title="Click to inspect figure · Double-click to zoom" type="button">
                        <img alt="${pl.alt.replace(/"/g, '&quot;')}" src="${pl.src}"/>
                        <span>${pl.shortCap}</span>
                    </button>`
                ).join('');
            }
            if (tagsEl) {
                tagsEl.innerHTML = st.tags.map(t => `<span>${t}</span>`).join('');
            }
            if (actionsEl) {
                const citeBtnHtml = RES_CITATIONS[st.id]
                    ? `<button class="btn btn-secondary btn-sm res-cite-btn" id="resCiteToggleBtn" type="button"><i class="fas fa-quote-left"></i> Cite · BibTeX</button>`
                    : '';
                actionsEl.innerHTML = st.actionsHtml + citeBtnHtml;
                actionsEl.style.display = actionsEl.innerHTML.trim() ? 'flex' : 'none';
            }

            renderCiteDrawer();
            renderSelectorStrip();
            renderSpecTabs();
            renderPlateStage();
            if (curLens === 'manifold') mountActiveManifold();
        }

        function selectStudy(nextIdx, animate = true) {
            curStudy = ((nextIdx % studies.length) + studies.length) % studies.length;
            curSpecIdx = 0;
            curPlateIdx = 0;
            curCiteOpen = false;
            if (animate && document.startViewTransition && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
                document.startViewTransition(() => paintStudy());
            } else {
                paintStudy();
            }
            if (scrollFillEl && !isStickyMode()) {
                scrollFillEl.style.width = `${(((curStudy + 1) / studies.length) * 100).toFixed(1)}%`;
            }
        }

        let lastScrollStudyIdx = 0;
        let manualLockUntil = 0;
        let scrollRaf = 0;

        function isStickyMode() {
            return Boolean(resTrack && resPin && window.innerWidth > 1080 && resTrack.offsetHeight > resPin.offsetHeight + 80);
        }

        function syncResTrackHeight() {
            if (!resTrack) return;
            if (window.innerWidth <= 1080) {
                resTrack.style.height = 'auto';
                return;
            }
            resTrack.style.height = `${Math.max(260, studies.length * 55)}vh`;
        }

        function scrollResearchTrackToIndex(idx) {
            if (!resTrack || !resPin || !isStickyMode() || idx < 0 || !studies.length) return;
            const stickyOff = window.innerHeight <= 840 ? 68 : 72;
            const topY = window.scrollY + resTrack.getBoundingClientRect().top;
            const scrollable = Math.max(1, resTrack.offsetHeight - resPin.offsetHeight);
            const frac = (idx + 0.5) / studies.length;
            const targetY = Math.max(0, topY - stickyOff + frac * scrollable);
            window.scrollTo({ top: targetY, behavior: 'smooth' });
        }

        function onResearchScroll() {
            scrollRaf = 0;
            if (!resTrack || !resPin) return;
            if (!isStickyMode()) {
                if (scrollFillEl) scrollFillEl.style.width = `${(((curStudy + 1) / studies.length) * 100).toFixed(1)}%`;
                return;
            }
            const stickyOff = window.innerHeight <= 840 ? 68 : 72;
            const rect = resTrack.getBoundingClientRect();
            const pinH = resPin.offsetHeight || window.innerHeight;
            const scrollable = Math.max(1, resTrack.offsetHeight - pinH);
            const traveled = Math.max(0, Math.min(scrollable, stickyOff - rect.top));
            const frac = scrollable > 0 ? traveled / scrollable : 0;
            if (scrollFillEl) {
                scrollFillEl.style.width = `${Math.max(100 / studies.length, frac * 100).toFixed(1)}%`;
            }
            if (performance.now() < manualLockUntil) return;
            const idx = Math.min(studies.length - 1, Math.floor(frac * studies.length));
            if (idx !== lastScrollStudyIdx) {
                lastScrollStudyIdx = idx;
                if (idx !== curStudy) selectStudy(idx, false);
            }
        }

        function triggerManualStudy(nextIdx) {
            const targetIdx = ((nextIdx % studies.length) + studies.length) % studies.length;
            manualLockUntil = performance.now() + 1400;
            lastScrollStudyIdx = targetIdx;
            if (scrollFillEl) {
                scrollFillEl.style.width = `${(((targetIdx + 1) / studies.length) * 100).toFixed(1)}%`;
            }
            selectStudy(targetIdx, true);
            scrollResearchTrackToIndex(targetIdx);
        }

        if (stripEl) {
            stripEl.addEventListener('click', (e) => {
                const btn = e.target.closest('.res-tab-btn[data-sidx]');
                if (!btn) return;
                const sidx = Number(btn.dataset.sidx);
                if (!Number.isNaN(sidx)) triggerManualStudy(sidx);
            });
        }
        if (prevStudyBtn) prevStudyBtn.addEventListener('click', () => triggerManualStudy(curStudy - 1));
        if (nextStudyBtn) nextStudyBtn.addEventListener('click', () => triggerManualStudy(curStudy + 1));

        window.addEventListener('scroll', () => {
            if (!scrollRaf) scrollRaf = requestAnimationFrame(onResearchScroll);
        }, { passive: true });
        window.addEventListener('resize', () => {
            syncResTrackHeight();
            onResearchScroll();
        }, { passive: true });

        lensBtns.forEach(btn => {
            btn.addEventListener('click', () => setLens(btn.dataset.resLens));
        });

        if (specTabsEl) {
            specTabsEl.addEventListener('click', (e) => {
                const btn = e.target.closest('.res-spec-btn[data-specidx]');
                if (!btn) return;
                curSpecIdx = Number(btn.dataset.specidx) || 0;
                renderSpecTabs();
                mountActiveManifold();
            });
        }

        if (thumbsEl) {
            thumbsEl.addEventListener('click', (e) => {
                const btn = e.target.closest('.res-thumb-btn[data-pidx]');
                if (!btn) return;
                curPlateIdx = Number(btn.dataset.pidx) || 0;
                setLens('plates');
            });
            thumbsEl.addEventListener('dblclick', (e) => {
                const btn = e.target.closest('.res-thumb-btn[data-pidx]');
                if (!btn) return;
                const pl = studies[curStudy]?.plates[Number(btn.dataset.pidx) || 0];
                pl?.triggerEl?.click();
            });
        }

        if (platePrevBtn) platePrevBtn.addEventListener('click', () => { curPlateIdx--; renderPlateStage(); });
        if (plateNextBtn) plateNextBtn.addEventListener('click', () => { curPlateIdx++; renderPlateStage(); });
        if (plateZoomBtn) {
            plateZoomBtn.addEventListener('click', () => {
                studies[curStudy]?.plates[curPlateIdx]?.triggerEl?.click();
            });
        }
        if (actionsEl) {
            actionsEl.addEventListener('click', (e) => {
                if (e.target.closest('#resCiteToggleBtn')) {
                    curCiteOpen = !curCiteOpen;
                    renderCiteDrawer();
                }
            });
        }
        if (citeDrawerEl) {
            citeDrawerEl.addEventListener('click', (e) => {
                const fmtBtn = e.target.closest('.res-cite-fmt[data-res-fmt]');
                if (fmtBtn) {
                    curCiteFmt = fmtBtn.dataset.resFmt === 'apa' ? 'apa' : 'bibtex';
                    renderCiteDrawer();
                    return;
                }
                const copyBtn = e.target.closest('#resCiteCopyBtn');
                if (copyBtn) {
                    const st = studies[curStudy];
                    const citeData = st ? RES_CITATIONS[st.id] : null;
                    const txt = citeData ? (citeData[curCiteFmt] || citeData.bibtex) : '';
                    if (txt && navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(txt).catch(() => {});
                    }
                    copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied';
                    showToast(`Copied ${curCiteFmt.toUpperCase()} citation · ${st ? st.short : 'Paper'}`);
                    setTimeout(() => {
                        if (copyBtn.isConnected) copyBtn.innerHTML = '<i class="fas fa-copy"></i> Copy Citation';
                    }, 1400);
                }
            });
        }

        document.addEventListener('portfolioViewModeChange', () => paintStudy());
        syncResTrackHeight();
        paintStudy();
        onResearchScroll();
    })();

});
