/**
 * 38 Domain-Specific 3D / 4D / 5D Interactive Telemetry Labs (19 Non-Research Case Studies x 2 Labs)
 * Extends Research3DLab with project-faithful manifolds across surface, scatter, bars3d, and topology3d modes.
 */
(function (global) {
    'use strict';

    if (!global.Research3DLab) return;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const lerp = (a, b, t) => a + (b - a) * t;

    function buildSurfaceGrid(nx, ny, fn) {
        const rows = [];
        for (let yi = 0; yi < ny; yi++) {
            const row = [];
            const uY = yi / (ny - 1);
            const y = lerp(-0.9, 0.9, uY);
            for (let xi = 0; xi < nx; xi++) {
                const uX = xi / (nx - 1);
                const x = lerp(-0.9, 0.9, uX);
                row.push(Object.assign({ x, y }, fn(uX, uY, xi, yi)));
            }
            rows.push(row);
        }
        return rows;
    }

    const SPECS = {
        // =====================================================================
        // 1. 2456.ai — Autonomous AI Tool Discovery & DAG Generation
        // =====================================================================
        '2456-search-surface': {
            id: '2456-search-3d',
            mode: 'surface',
            palette: 'cyber',
            kicker: '5D Semantic Catalog Manifold · 5,000+ Indexed AI Tools (Pinecone + FastAPI)',
            title: '3D Catalog Scale × Top-K Retrieval Precision × Sub-25ms Search Latency',
            axes: {
                xLabel: 'Indexed Catalog (500 → 5,000+ Tools)', xShort: 'Tools Catalog',
                yLabel: 'RAG Query Depth (1 → 6 Chained Steps)', yShort: 'Chain Depth',
                zLabel: 'Retrieval Recall@10 (72% → 99.4%)', zShort: 'Recall@10',
                t4Label: 'Pipeline State (Manual Search → Autonomous RAG)',
                d5Label: 'API Speed (<25ms Pinecone)', d5Short: 'Speed Score'
            },
            d5MinLabel: 'Slow Manual', d5MaxLabel: '<25ms Pinecone',
            camera: { yaw: 0.72, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.35 ? 'Mode 1: SQL Keyword Scan' : (t < 0.72 ? 'Mode 2: Raw Embeddings' : 'Mode 3: Pinecone + FastAPI (<25ms)'),
            buildGrid: (t4) => buildSurfaceGrid(8, 6, (ux, uy) => {
                const base = 0.72 + 0.14 * ux - 0.12 * uy;
                const boost = lerp(0.0, 0.28, t4) * (0.85 + 0.15 * ux);
                const recall = clamp(base + boost - 0.05 * Math.pow(uy, 2), 0.55, 0.994);
                const ms = lerp(380, 21, t4) * (0.75 + 0.35 * uy);
                return {
                    z: lerp(-0.6, 0.68, (recall - 0.55) / 0.45),
                    c5: clamp(1 - ms / 420, 0.08, 0.99),
                    title: `${Math.round(500 + ux * 4500)} Tools · ${Math.round(1 + uy * 5)}-Step Chain`,
                    html: `1D Catalog: <b>${Math.round(500 + ux * 4500)} AI Tools</b><br>2D Chain: <b>${Math.round(1 + uy * 5)} Steps</b><br>3D Recall: <b>${(recall * 100).toFixed(1)}%</b><br>5D Search Latency: <b>${ms.toFixed(1)} ms</b>`
                };
            }),
            getLandmarks: (t4) => [{
                x: 0.85, y: 0.65, z: lerp(-0.15, 0.67, t4), c5: clamp(t4, 0.2, 0.98), r: 8,
                tag: '5,000+ Tools (<25ms)',
                title: '2456.ai Full Catalog Sweet Spot',
                html: 'Indexes 5,000+ tools in Pinecone with <b><25ms semantic search</b> and <b><50ms Django+FastAPI response</b>.'
            }],
            insight: 'Scrub 4D Optimization to see Pinecone vector indexing lift complex multi-step tool retrieval past <strong>99% validity</strong> at <strong>&lt;25ms search latency</strong>.'
        },
        '2456-dag-topology': {
            id: '2456-dag-flow',
            mode: 'topology3d',
            palette: 'plasma',
            kicker: '5D Autonomous DAG Assembly · Zero Manual Assembly Pipeline',
            title: 'Live Hybrid Django + FastAPI + Pinecone + LangChain Execution Graph',
            axes: {
                xLabel: 'Pipeline Stage (Intent → Retrieve → DAG → Exec)', xShort: 'Stage X',
                yLabel: 'Compute Plane (API ↔ Vector ↔ Billing)', yShort: 'Plane Y',
                zLabel: 'Semantic Confidence (0.5 → 1.0)', zShort: 'Validity Z',
                t4Label: 'DAG Compilation Progress',
                d5Label: 'Step Load & Criticality', d5Short: 'Load Factor'
            },
            d5MinLabel: 'Lightweight', d5MaxLabel: 'Heavy Orchestrator',
            camera: { yaw: 0.62, pitch: 0.40, zoom: 1.02 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.35 ? 'Stage 1: Intent Parse' : (t < 0.72 ? 'Stage 2: Pinecone Top-K Fetch' : 'Stage 3: 100% Valid DAG Locked'),
            buildGraph: (t4) => {
                const v = clamp(0.45 + 0.55 * t4, 0, 1);
                return {
                    nodes: [
                        { id: 'ui', x: -0.85, y: 0.0, z: 0.05, c5: 0.55, r5: 9, tag: 'Prompt Intent', title: 'User Goal Prompt', html: 'Captures natural language workflow objective.' },
                        { id: 'django', x: -0.35, y: -0.55, z: 0.22 * v, c5: 0.42, r5: 10, tag: 'Django Auth/Billing', title: 'Django Core + Stripe', html: 'User auth, saved stacks, and Stripe SaaS metering.' },
                        { id: 'pinecone', x: -0.15, y: 0.55, z: 0.45 * v, c5: 0.82, r5: 12, highlight: true, tag: 'Pinecone <25ms', title: 'Pinecone Vector Store', html: 'Sub-25ms similarity match across 5,000+ indexed tools.' },
                        { id: 'fastapi', x: 0.35, y: 0.0, z: 0.52 * v, c5: 0.90, r5: 13, highlight: true, tag: 'LangChain RAG', title: 'FastAPI Async Compiler', html: 'Deterministic acyclic DAG assembly with schema checks.' },
                        { id: 'pg', x: 0.85, y: -0.40, z: 0.30 * v, c5: 0.72, r5: 10, tag: 'PostgreSQL', title: 'PostgreSQL State DB', html: 'Persists validated workflow graph & user telemetry.' },
                        { id: 'dag', x: 0.88, y: 0.42, z: 0.62 * v, c5: 0.96, r5: 12, tag: 'Valid DAG (100%)', title: 'Executable DAG Output', html: 'Zero broken tool edges; ready for instant execution.' }
                    ],
                    edges: [
                        { from: 'ui', to: 'django', c5: 0.45, speed: 0.9 },
                        { from: 'ui', to: 'pinecone', c5: 0.85, width: 2.8, speed: 1.3 },
                        { from: 'pinecone', to: 'fastapi', c5: 0.92, width: 2.8, speed: 1.4 },
                        { from: 'django', to: 'fastapi', c5: 0.55, speed: 1.0 },
                        { from: 'fastapi', to: 'pg', c5: 0.75, speed: 1.1 },
                        { from: 'fastapi', to: 'dag', c5: 0.96, width: 3.0, speed: 1.5 }
                    ]
                };
            },
            insight: 'Hybrid control plane separates Stripe/auth governance in <strong>Django</strong> from low-latency <strong>FastAPI + Pinecone</strong> DAG synthesis (&lt;50ms API SLA).'
        },

        // =====================================================================
        // 2. Ambica Dovetail — Healthcare ERP & 102-Unit Fleet Logistics
        // =====================================================================
        'dovetail-erp-surface': {
            id: 'dovetail-erp-3d',
            mode: 'surface',
            palette: 'thermal',
            kicker: '5D NetSuite ERP & DocuSign Execution Surface ($141.3M Active Cargo)',
            title: '3D SuiteQL Streams (1 → 20) × Record Mirroring (51,462 Invoices) × Cycle Time',
            axes: {
                xLabel: 'Parallel SuiteQL Workers (1 → 20 Streams)', xShort: 'Workers',
                yLabel: 'Workload Scale (5K → 51,462 Invoices)', yShort: 'Invoices K',
                zLabel: 'Real-Time Sync Freshness (0 → 100%)', zShort: 'Freshness %',
                t4Label: 'Ops Era (7-Day Paper → Sub-60s Autonomous)',
                d5Label: 'P&L Tick Latency (3s Target)', d5Short: 'Tick Speed'
            },
            d5MinLabel: '7-Day Stall', d5MaxLabel: '3s NetSuite Tick',
            camera: { yaw: 0.68, pitch: 0.45, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.35 ? 'Legacy: 7-Day Paper Clipboard Stall' : (t < 0.72 ? 'Hybrid: OTP Edge Bridge Active' : 'Live: 20 SuiteQL Streams (<60s Approvals)'),
            buildGrid: (t4) => buildSurfaceGrid(8, 6, (ux, uy) => {
                const throughput = lerp(0.18, 0.98, t4) * (0.55 + 0.45 * ux) * (1 - 0.14 * uy * (1 - t4));
                const mins = lerp(10080, 0.9, clamp(throughput, 0.1, 1.0));
                return {
                    z: lerp(-0.62, 0.68, clamp(throughput, 0, 1)),
                    c5: clamp(throughput, 0.05, 0.98),
                    title: `${Math.round(1 + ux * 19)} SuiteQL Streams · ${Math.round(5 + uy * 46.4)}K Invoices`,
                    html: `1D Streams: <b>${Math.round(1 + ux * 19)} Parallel Workers</b><br>2D Records: <b>${Math.round(5000 + uy * 46462).toLocaleString()} Invoices</b><br>3D Freshness: <b>${(throughput * 100).toFixed(1)}%</b><br>5D Approval Lag: <b>${mins > 60 ? (mins / 60).toFixed(1) + ' hrs' : mins.toFixed(1) + ' min'}</b>`
                };
            }),
            getLandmarks: (t4) => [{
                x: 0.9, y: 0.85, z: lerp(-0.48, 0.67, t4), c5: lerp(0.12, 0.98, t4), r: 8,
                tag: '51,462 Invoices (3s Tick)',
                title: 'Full Production NetSuite Mirror',
                html: '20 parallel SuiteQL sync streams mirror 51,462 invoices, 35,935 SOs & $141.3M cargo with a <b>3-second continuous P&L tick</b>.'
            }],
            insight: 'Parallelizing SuiteQL ingestion across <strong>20 workers</strong> compresses multi-day paper approval bottlenecks down to <strong>sub-60-second</strong> DocuSign execution.'
        },
        'dovetail-fleet-5d': {
            id: 'dovetail-fleet-scatter',
            mode: 'scatter',
            palette: 'cyber',
            kicker: '5D Multi-Modal Cold-Chain Telematics · 102 Active Vehicles (92.7K km / 30D)',
            title: '5D Fleet Units by Dispatch Distance × Cargo Value × On-Time Cold-Chain SLA',
            axes: {
                xLabel: '30D Route Mileage (km)', xShort: 'Distance km',
                yLabel: 'Assigned Cargo Value ($M)', yShort: 'Cargo Value',
                zLabel: 'On-Time Telemetry SLA %', zShort: 'SLA %',
                t4Label: 'Dispatch Horizon (Week 1 → Day 30)',
                d5Label: 'Vehicle Class & Payload Weight', d5Short: 'Fleet Class'
            },
            d5MinLabel: 'Last-Mile Bike', d5MaxLabel: 'Heavy Air/Truck',
            camera: { yaw: 0.65, pitch: 0.42, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => `30-Day Telematics Window: Day ${Math.max(1, Math.round(t * 30))} (92.7K km)`,
            buildPoints: (t4) => {
                const fleets = [
                    { name: 'Metro Delivery Bikes (28 units)', km: 14200, val: 6.4, sla: 0.94, cls: 0.22, sz: 6 },
                    { name: 'City Phlebotomy Couriers (18 units)', km: 11800, val: 9.2, sla: 0.96, cls: 0.35, sz: 7 },
                    { name: 'Refrigerated Chiller Vans (24 units)', km: 22400, val: 32.5, sla: 0.985, cls: 0.62, sz: 10 },
                    { name: 'Regional Cold-Chain Trucks (19 units)', km: 29100, val: 48.8, sla: 0.992, cls: 0.82, sz: 13 },
                    { name: 'Trunk Long-Haul Semi Fleet (9 units)', km: 11600, val: 26.1, sla: 0.995, cls: 0.90, sz: 14 },
                    { name: 'Medical Air Cargo Links (4 Routes)', km: 3600, val: 18.3, sla: 0.998, cls: 0.98, sz: 11 }
                ];
                return fleets.map((f, idx) => {
                    const ux = (f.km * (0.25 + 0.75 * t4)) / 31000;
                    const uy = f.val / 52;
                    return {
                        x: lerp(-0.85, 0.85, ux),
                        y: lerp(-0.82, 0.82, uy),
                        z: lerp(-0.55, 0.68, (f.sla - 0.90) / 0.10),
                        c5: f.cls,
                        r5: f.sz,
                        highlight: idx >= 2,
                        tag: f.name.split(' (')[0],
                        title: f.name,
                        html: `1D Distance: <b>${Math.round(f.km * (0.25 + 0.75 * t4)).toLocaleString()} km</b><br>2D Pipeline Value: <b>$${f.val}M</b><br>3D GPS SLA: <b>${(f.sla * 100).toFixed(1)}%</b>`
                    };
                });
            },
            insight: 'Live <strong>Cartrack + Trello GPS telemetry</strong> tracks all <strong>102 multi-modal vehicles</strong> carrying $141.3M in regulated medical shipments.'
        },

        // =====================================================================
        // 3. Ballyhass Adventure — Deterministic Booking Engine
        // =====================================================================
        'ballyhass-capacity-surface': {
            id: 'ballyhass-cap-3d',
            mode: 'surface',
            palette: 'cyber',
            kicker: '5D Deterministic Slot Availability · Mallow & Coachford Activity Lakes',
            title: '3D Venue Time-Slot Matrix × Live Ticket Inventory × Surge Pressure',
            axes: {
                xLabel: 'Hourly Session Window (09:00 → 17:00)', xShort: 'Time Slot',
                yLabel: 'Activity Zones (Aquapark / Wake / Zip / Kayak)', yShort: 'Activities',
                zLabel: 'Remaining Bookable Seats', zShort: 'Open Capacity',
                t4Label: 'Demand Wave (Midweek Calm → Peak Saturday)',
                d5Label: 'Direct Checkout Match Confidence', d5Short: 'Checkout Fit'
            },
            d5MinLabel: 'Sold Out (Blocked)', d5MaxLabel: 'Verified Open',
            camera: { yaw: 0.70, pitch: 0.44, zoom: 1.0 },
            defaultT4: 0.75,
            formatT4: (t) => t < 0.35 ? 'Midweek Quiet (High Open Capacity)' : (t < 0.75 ? 'Weekend Afternoon Surge' : 'Peak Bank Holiday Capacity Guard'),
            buildGrid: (t4) => buildSurfaceGrid(8, 6, (ux, uy) => {
                const peakBell = Math.exp(-Math.pow((ux - 0.52) / 0.32, 2));
                const soldRatio = clamp(0.18 + 0.68 * t4 * peakBell + 0.1 * Math.sin(uy * 4), 0.05, 0.96);
                const open = 1 - soldRatio;
                return {
                    z: lerp(-0.6, 0.68, open),
                    c5: clamp(open, 0.05, 0.98),
                    title: `${['Aquapark', 'Wakeboard', 'Zipline', 'Kayaking', 'Archery', 'High Ropes'][Math.min(5, Math.round(uy * 5))]} @ ${9 + Math.round(ux * 8)}:00`,
                    html: `1D Window: <b>${9 + Math.round(ux * 8)}:00</b><br>3D Open Capacity: <b>${Math.round(open * 40)} / 40 seats</b><br>Hallucination Filter: <b>${open > 0.05 ? 'Listed as Clickable Button' : 'Auto-Suppressed'}</b>`
                };
            }),
            getLandmarks: () => [{
                x: 0.05, y: -0.9, z: -0.45, c5: 0.1, r: 7,
                tag: 'Zero-Seat Guarded',
                title: '100% Zero Hallucination Shield',
                html: 'Middleware subtracts live API allocations in <480ms and never surfaces sold-out sessions to guests.'
            }],
            insight: 'Unlike static LLM bots that invent timeslots, the middleware intersects Voiceflow date normalization (`YYYY-MM-DD`) directly with real capacity counts.'
        },
        'ballyhass-middleware-flow': {
            id: 'ballyhass-flow-3d',
            mode: 'topology3d',
            palette: 'safety',
            kicker: '5D Conversational Webhook Architecture (<480ms End-to-End Turnaround)',
            title: 'Voiceflow Agent -> Date/Venue Normalizer -> Live Capacity Sieve -> 1-Click Checkout',
            axes: {
                xLabel: 'Request Hop (Chat → Middleware → API)', xShort: 'Pipeline Hop',
                yLabel: 'Normalization Track (Date / Venue / Filter)', yShort: 'Branch Y',
                zLabel: 'Determinism Guarantee (%)', zShort: 'Precision %',
                t4Label: 'Webhook Execution Window (0 → 480ms)',
                d5Label: 'Stage Speed & Criticality', d5Short: 'Latency ms'
            },
            d5MinLabel: 'Slow Rest', d5MaxLabel: 'Instant Deterministic',
            camera: { yaw: 0.62, pitch: 0.40, zoom: 1.02 },
            defaultT4: 1.0,
            formatT4: (t) => `Execution Check: ${Math.round(t * 480)} ms / <480ms Budget`,
            buildGraph: (t4) => ({
                nodes: [
                    { id: 'vf', x: -0.90, y: 0, z: 0.1, c5: 0.6, r5: 10, tag: 'Voiceflow Chat', title: 'Colloquial Query', html: '"Next Saturday at Mallow for 4"' },
                    { id: 'date', x: -0.35, y: -0.5, z: 0.35, c5: 0.78, r5: 9, tag: 'YYYY-MM-DD', title: 'Relative Date Resolver', html: 'Deterministic timezone-aware date coercion.' },
                    { id: 'venue', x: -0.35, y: 0.5, z: 0.35, c5: 0.78, r5: 9, tag: 'Mallow/Coachford', title: 'Venue Entity Normalizer', html: 'Resolves fuzzy park mentions to exact center IDs.' },
                    { id: 'filter', x: 0.30, y: 0, z: 0.52 * (0.4 + 0.6 * t4), c5: 0.94, r5: 13, highlight: true, tag: 'Capacity Filter', title: 'Live Slot Aggregator', html: 'JSON filtering, seat subtraction, price formatting (<480ms).' },
                    { id: 'pay', x: 0.90, y: 0, z: 0.65, c5: 0.98, r5: 12, tag: '1-Click Checkout', title: 'Pre-Filled Booking URL', html: 'Maps straight to structured booking checkout flow.' }
                ],
                edges: [
                    { from: 'vf', to: 'date', c5: 0.75, speed: 1.3 },
                    { from: 'vf', to: 'venue', c5: 0.75, speed: 1.3 },
                    { from: 'date', to: 'filter', c5: 0.92, speed: 1.5 },
                    { from: 'venue', to: 'filter', c5: 0.92, speed: 1.5 },
                    { from: 'filter', to: 'pay', c5: 0.98, width: 3.0, speed: 1.6 }
                ]
            }),
            insight: 'Strict deterministic orchestration completes natural-language date parsing, venue resolution, and capacity checks inside a <strong>&lt;480ms p95</strong> webhook SLA.'
        },

        // =====================================================================
        // 4. CoreImmersive Film — Call Sheet PDF Parser & Set Compliance
        // =====================================================================
        'coreimmersive-penalty-bars': {
            id: 'coreimmersive-bars-3d',
            mode: 'bars3d',
            palette: 'thermal',
            kicker: '5D SAG-AFTRA Meal Penalty & Overtime Risk Prevention ($18K+/Day Saved)',
            title: '3D Crew Department Compliance Clock vs Penalty Risk ($0.00 Target)',
            axes: {
                xLabel: 'Set Departments (Cast / Camera / Grip / Stunts / Hair)', xShort: 'Departments',
                yLabel: 'Manual Email Chaos vs CoreImmersive Radar', yShort: 'Workflow Mode',
                zLabel: 'Meal / Overtime Penalty Exposure ($)', zShort: 'Penalty Risk $',
                t4Label: 'Shoot Clock (Hour 0 → 6h SAG-AFTRA Cutoff)',
                d5Label: 'Violation Severity Index', d5Short: 'Risk Tier'
            },
            d5MinLabel: '$0 Compliant', d5MaxLabel: '$18K+ Shoot Loss',
            camera: { yaw: 0.70, pitch: 0.44, zoom: 1.0 },
            defaultT4: 0.85,
            formatT4: (t) => `Shoot Window Elapsed: ${(t * 6.5).toFixed(1)}h (6.0h SAG Meal Trigger)`,
            buildBars: (t4) => {
                const depts = ['Principal Cast', 'Camera & Steadicam', 'Grip & Electric', 'Stunt Crew', 'Sound & Script'];
                const baseManual = [0.92, 0.78, 0.84, 0.88, 0.65];
                const bars = [];
                depts.forEach((d, i) => {
                    const x = lerp(-0.8, 0.8, i / 4);
                    const manualH = clamp(baseManual[i] * (0.35 + 0.65 * t4), 0.12, 1.0);
                    bars.push({
                        x, y: -0.45, w: 0.22, d: 0.24,
                        zTop: lerp(-0.55, 0.66, manualH), c5: clamp(manualH, 0.2, 0.98),
                        tag: manualH > 0.72 ? `$${Math.round(manualH * 5)}K Risk` : '',
                        title: `${d} (Before: 2AM Email)`,
                        html: `Mode: <b>Manual PDF Blast</b><br>Penalty Exposure: <b>~$${Math.round(manualH * 4800).toLocaleString()}</b>`
                    });
                    bars.push({
                        x, y: 0.45, w: 0.22, d: 0.24,
                        zTop: lerp(-0.55, -0.35, 0.2), c5: 0.08,
                        tag: '$0',
                        title: `${d} (CoreImmersive Guarded)`,
                        html: `Automated 6h Countdown + Radar: <b>$0.00 Fine</b>`
                    });
                });
                return bars;
            },
            insight: 'Automated <strong>6-hour SAG-AFTRA countdown timers</strong> and live Doppler weather alerts cut daily meal penalties & turnaround losses to <strong>$0.00</strong>.'
        },
        'coreimmersive-parser-surface': {
            id: 'coreimmersive-parser-3d',
            mode: 'surface',
            palette: 'cyber',
            kicker: '5D Document AI Call Sheet Extraction Manifold (99.2% Accuracy · 4.2s Ingest)',
            title: '3D Multi-Page PDF Density × OCR Table Complexity × Extraction Accuracy',
            axes: {
                xLabel: 'Call Sheet Pages (2 → 18 Pages)', xShort: 'PDF Pages',
                yLabel: 'Layout Chaos (Tables / Hand Edits)', yShort: 'Layout Density',
                zLabel: 'Entity Extraction Precision (65% → 99.2%)', zShort: 'Accuracy %',
                t4Label: 'Parser Pipeline (Regex Only → Cloud Document AI)',
                d5Label: 'Inbound Turnaround (4.2s SLA)', d5Short: 'Ingest Speed'
            },
            d5MinLabel: 'Manual 2h Lag', d5MaxLabel: '4.2s Document AI',
            camera: { yaw: 0.68, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.4 ? 'Naive PDF Text Dump' : (t < 0.75 ? 'Table Heuristics' : 'GCP Document AI Schema (99.2%)'),
            buildGrid: (t4) => buildSurfaceGrid(8, 6, (ux, uy) => {
                const raw = 0.68 - 0.16 * uy - 0.08 * ux;
                const val = clamp(lerp(raw, 0.992 - 0.015 * uy, t4), 0.52, 0.995);
                return {
                    z: lerp(-0.6, 0.68, (val - 0.5) / 0.5),
                    c5: clamp((val - 0.55) / 0.44, 0, 1),
                    title: `${Math.round(2 + ux * 16)}p Call Sheet`,
                    html: `Accuracy: <b>${(val * 100).toFixed(1)}%</b><br>Turnaround: <b>${lerp(42, 4.2, t4).toFixed(1)}s</b>`
                };
            }),
            insight: 'Ingests dense late-night Hollywood PDF email blasts and syncs cast call times, locations, and union rules into Director Dashboards in <strong>4.2 seconds</strong>.'
        },

        // =====================================================================
        // 5. Django Voice Agent — Retell AI + 2-Way Django + Cal.com + Recall.ai
        // =====================================================================
        'voice-latency-surface': {
            id: 'django-voice-latency',
            mode: 'surface',
            palette: 'cyber',
            kicker: '5D Conversational Telephony Loop · <800ms STT + LLM + Neural TTS',
            title: '3D LLM Reasoning Tokens × Network Jitter × Total End-to-End Voice Latency',
            axes: {
                xLabel: 'Stream Buffer Window (ms)', xShort: 'Audio Stream',
                yLabel: 'Qualification Prompt Branching', yShort: 'Logic Branches',
                zLabel: 'Turnaround Latency (400ms → 2,400ms)', zShort: 'Voice SLA ms',
                t4Label: 'Turn Progression (Greeting → Live Calendar Check)',
                d5Label: 'Human Conversational Feel', d5Short: 'Naturalness'
            },
            d5MinLabel: 'Robotic Lag', d5MaxLabel: '<800ms Natural',
            camera: { yaw: 0.72, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => `Live Call Optimization: ${Math.round(lerp(2200, 760, t))}ms Avg Turn`,
            buildGrid: (t4) => buildSurfaceGrid(8, 6, (ux, uy) => {
                const ms = lerp(1950 + uy * 450, 560 + uy * 240 + ux * 90, t4);
                const quality = clamp(1 - (ms - 500) / 1900, 0.05, 0.98);
                return {
                    z: lerp(-0.6, 0.68, quality),
                    c5: quality,
                    title: `${Math.round(ms)}ms Turnaround`,
                    html: `Turn Latency: <b>${Math.round(ms)} ms</b><br>Booking Velocity: <b>From Days → <3 Minutes</b>`
                };
            }),
            getLandmarks: () => [{
                x: -0.4, y: -0.4, z: 0.62, c5: 0.96, r: 8,
                tag: '<800ms Sweet Spot',
                title: 'Retell AI Sub-Second Loop',
                html: 'Streaming STT + compact prompt FSM + neural TTS maintains <b><800ms conversational cadence</b>.'
            }],
            insight: 'Sustaining <strong>&lt;800ms total response latency</strong> keeps qualified leads engaged long enough to complete live <strong>Cal.com</strong> bookings on the first call.'
        },
        'voice-bidirectional-sync': {
            id: 'django-voice-topology',
            mode: 'topology3d',
            palette: 'safety',
            kicker: '5D Two-Way Parity Architecture · Django 5.x + Retell + Cal.com + Recall.ai',
            title: 'Autonomous Voice Qualification -> Real-Time Calendar -> Post-Meeting Bot Dossier',
            axes: {
                xLabel: 'Call Lifecycle Stage', xShort: 'Lifecycle X',
                yLabel: 'Subsystem Plane', yShort: 'Subsystem Y',
                zLabel: 'State Synchronization Parity (%)', zShort: 'Parity 100%',
                t4Label: 'Closed-Loop Booking Flow',
                d5Label: 'Automation Coverage', d5Short: 'Auto Coverage'
            },
            d5MinLabel: 'Manual SDR', d5MaxLabel: '100% 2-Way Parity',
            camera: { yaw: 0.62, pitch: 0.40, zoom: 1.02 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.5 ? 'Phase 1: Inbound/Outbound Call' : 'Phase 2: 100% Two-Way Admin & Dossier Sync',
            buildGraph: (t4) => ({
                nodes: [
                    { id: 'retell', x: -0.88, y: 0, z: 0.25, c5: 0.86, r5: 12, highlight: true, tag: 'Retell Voice <800ms', title: 'Retell Telephony', html: 'Qualifies prospect naturally & captures intent.' },
                    { id: 'django', x: -0.15, y: 0, z: 0.50 * (0.4 + 0.6 * t4), c5: 0.96, r5: 14, highlight: true, tag: 'Django 5.x Admin', title: 'Two-Way Django Parity', html: 'Zero prompt drift; live UI mirrors webhooks 1:1.' },
                    { id: 'cal', x: 0.55, y: -0.52, z: 0.42, c5: 0.90, r5: 11, tag: 'Cal.com Slot (<3m)', title: 'Smart Scheduling', html: 'Checks live calendar windows and locks booking in <3 min.' },
                    { id: 'recall', x: 0.88, y: 0.46, z: 0.58, c5: 0.94, r5: 12, tag: 'Recall.ai Bot', title: 'Meeting Intelligence', html: 'Joins scheduled video call & emits structured dossier.' }
                ],
                edges: [
                    { from: 'retell', to: 'django', c5: 0.9, width: 2.6, speed: 1.4 },
                    { from: 'django', to: 'retell', c5: 0.85, width: 2.0, reverse: true, arch: -0.14, speed: 1.1 },
                    { from: 'django', to: 'cal', c5: 0.92, width: 2.6, speed: 1.3 },
                    { from: 'cal', to: 'recall', c5: 0.96, width: 2.8, speed: 1.2 }
                ]
            }),
            insight: 'Eliminates manual SDR chasing: a single voice turn updates <strong>Django 5.x Admin</strong> bi-directionally, books <strong>Cal.com</strong>, and dispatches a <strong>Recall.ai</strong> meeting bot.'
        },

        // =====================================================================
        // 6. Hddisenos Automation — 57 Self-Hosted Workflows ($0 Cloud SaaS Tax)
        // =====================================================================
        'hddisenos-cost-surface': {
            id: 'hddisenos-cost-3d',
            mode: 'surface',
            palette: 'safety',
            kicker: '5D Infrastructure Economics · Dedicated VPS (95.217.22.200) vs Cloud SaaS Tax',
            title: '3D Execution Volume × Workflow Fleet Size (1 → 57) × Unit Savings Margin',
            axes: {
                xLabel: 'Monthly Events (5K → 500K Ops)', xShort: 'Ops Volume',
                yLabel: 'Active Pipelines (5 → 57 Workflows)', yShort: 'Pipelines',
                zLabel: 'Cost Efficiency Advantage (%)', zShort: 'Savings Margin',
                t4Label: 'Architecture Shift (SaaS Lock-In → Self-Hosted Coolify)',
                d5Label: 'Per-Task Marginal Tax', d5Short: 'Tax Zeroed'
            },
            d5MinLabel: 'SaaS Spike ($ Tax)', d5MaxLabel: '$0.00 VPS Marginal',
            camera: { yaw: 0.70, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.4 ? 'SaaS Cloud Tier Throttling' : 'Dedicated Linux VPS + Coolify v4 ($0.00 Per-Task Tax)',
            buildGrid: (t4) => buildSurfaceGrid(8, 6, (ux, uy) => {
                const ops = Math.round(5000 + ux * 495000);
                const saasPenalty = 0.25 + 0.55 * ux * uy;
                const margin = clamp(lerp(1 - saasPenalty, 0.98 - 0.03 * ux, t4), 0.12, 0.99);
                return {
                    z: lerp(-0.6, 0.68, margin),
                    c5: margin,
                    title: `${ops.toLocaleString()} Ops · ${Math.round(5 + uy * 52)} Workflows`,
                    html: `Volume: <b>${ops.toLocaleString()} events/mo</b><br>Per-Task Cloud Tax: <b>${t4 > 0.7 ? '$0.00 (Self-Hosted)' : 'Tier Overages'}</b>`
                };
            }),
            insight: 'Owning a containerized <strong>Coolify v4 + PostgreSQL</strong> stack on `henry.lat` eliminates exponential per-operation SaaS vendor tax across all <strong>57 production workflows</strong>.'
        },
        'hddisenos-vps-fleet': {
            id: 'hddisenos-fleet-3d',
            mode: 'topology3d',
            palette: 'cyber',
            kicker: '5D Self-Hosted Event Mesh · 13.33s Avg Pipeline Execution Across 57 Flows',
            title: '3D Coolify Container Fleet Routing Gemini Vision, Facebook API & CRM',
            axes: {
                xLabel: 'Execution Layer', xShort: 'Execution X',
                yLabel: 'Target Connector Channel', yShort: 'Channel Y',
                zLabel: 'Throughput Utilization', zShort: 'Capacity Z',
                t4Label: 'Concurrent Event Surge Load',
                d5Label: 'Execution SLA Health (13.33s)', d5Short: 'SLA Health'
            },
            d5MinLabel: 'Queued', d5MaxLabel: '13.33s Settled',
            camera: { yaw: 0.64, pitch: 0.42, zoom: 1.02 },
            defaultT4: 1.0,
            formatT4: (t) => `Active Fleet Utilization: ${Math.round(12 + t * 45)} / 57 Concurrent Workflows`,
            buildGraph: (t4) => ({
                nodes: [
                    { id: 'wh', x: -0.90, y: 0, z: 0.12, c5: 0.72, r5: 10, tag: 'Webhook Ingress', title: 'Multi-Tenant Ingress', html: 'Receives leads, ad clicks, and image jobs.' },
                    { id: 'cool', x: -0.18, y: 0, z: 0.46, c5: 0.92, r5: 14, highlight: true, tag: 'Coolify Fleet (57)', title: 'VPS Container Fleet', html: '57 isolated pipelines averaging 13.33s latency.' },
                    { id: 'pg', x: -0.18, y: -0.65, z: 0.05, c5: 0.85, r5: 10, tag: 'PostgreSQL Core', title: 'Persistent Postgres', html: 'Audits workflow state, deduplication & retries.' },
                    { id: 'gem', x: 0.82, y: -0.52, z: 0.56, c5: 0.96, r5: 11, tag: 'Gemini Multimodal', title: 'Gemini Vision Pipe', html: 'Generates automotive & visual ad assets.' },
                    { id: 'fb', x: 0.85, y: 0.12, z: 0.34, c5: 0.80, r5: 10, tag: 'Facebook Graph', title: 'Auto Marketing Sync', html: 'Publishes verified creatives & campaign leads.' },
                    { id: 'crm', x: 0.82, y: 0.62, z: 0.28, c5: 0.88, r5: 10, tag: 'Bi-Dir CRM', title: 'Enterprise CRM Sync', html: 'Updates client records seamlessly without SaaS fees.' }
                ],
                edges: [
                    { from: 'wh', to: 'cool', c5: 0.82, width: 2.8, speed: 1.2 + t4 * 0.4 },
                    { from: 'cool', to: 'pg', c5: 0.85, speed: 1.0 },
                    { from: 'cool', to: 'gem', c5: 0.95, width: 2.6, speed: 1.4 },
                    { from: 'cool', to: 'fb', c5: 0.80, speed: 1.2 },
                    { from: 'cool', to: 'crm', c5: 0.88, speed: 1.3 }
                ]
            }),
            insight: 'All <strong>57 cross-department workflows</strong> execute deterministically inside self-hosted Docker containers backed by ACID PostgreSQL logs.'
        },

        // =====================================================================
        // 7. InstaMailAI — 8.4M+ Vector Search (<18.2ms) & 68.2% Token Trim
        // =====================================================================
        'instamail-hnsw-5d': {
            id: 'instamail-scatter-5d',
            mode: 'scatter',
            palette: 'cyber',
            kicker: '5D MongoDB Atlas HNSW Vector Space · 8.4M+ Indexed Email Chunks (<18.2ms p95)',
            title: 'Multi-Tenant Pre-Filtered Nearest Neighbors (Recall@10 = 97.4% · Zero Bleed)',
            axes: {
                xLabel: 'Semantic Embedding Dimension 1', xShort: 'Intent Dim 1',
                yLabel: 'Semantic Embedding Dimension 2', yShort: 'Topic Dim 2',
                zLabel: 'Cosine Relevance Score (0.4 → 0.99)', zShort: 'Cosine Match',
                t4Label: 'HNSW Pre-Filter Tightening (Unfiltered → Tenant Isolated)',
                d5Label: 'Recall@10 & Tenant Guard', d5Short: 'Recall@10'
            },
            d5MinLabel: 'Noise / Other Tenant', d5MaxLabel: 'Target Thread Match',
            camera: { yaw: 0.65, pitch: 0.42, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.4 ? 'Unfiltered KNN (Cross-Tenant Latency 450ms)' : 'HNSW Compound Pre-Filter (97.4% Recall@10, <18.2ms)',
            buildPoints: (t4) => {
                const pts = [];
                const clusters = [
                    { name: 'Q3 Pricing Contracts', cx: -0.45, cy: -0.35, r: 0.97, col: 0.96 },
                    { name: 'Escalation Support', cx: 0.55, cy: -0.25, r: 0.92, col: 0.84 },
                    { name: 'Invoice Renewals', cx: 0.25, cy: 0.55, r: 0.88, col: 0.72 },
                    { name: 'Boilerplate / Disclaimers (Stripped)', cx: -0.60, cy: 0.60, r: 0.42, col: 0.14 }
                ];
                clusters.forEach((cl, ci) => {
                    for (let k = 0; k < 5; k++) {
                        const a = k * 1.25;
                        const tight = ci === 3 ? (1.2 - 0.5 * t4) : (1.1 - 0.65 * t4);
                        const rec = ci === 3 ? clamp(0.45 - 0.35 * t4, 0.08, 0.5) : lerp(0.68, cl.r - k * 0.02, t4);
                        pts.push({
                            x: clamp(cl.cx + Math.cos(a) * 0.22 * tight, -0.9, 0.9),
                            y: clamp(cl.cy + Math.sin(a) * 0.22 * tight, -0.9, 0.9),
                            z: lerp(-0.58, 0.68, rec),
                            c5: cl.col,
                            r5: k === 0 ? 11 : 6.5,
                            highlight: k === 0 && ci < 3,
                            tag: k === 0 ? cl.name.split(' ')[0] : '',
                            title: cl.name,
                            html: `Cosine Score: <b>${rec.toFixed(3)}</b><br>Index Scale: <b>8.4M+ Vectors (<18.2ms p95)</b>`
                        });
                    }
                });
                return pts;
            },
            insight: 'Compound `tenant_id` pre-filtering + scalar quantization drops HNSW latency from <strong>450ms+ down to &lt;18.2ms</strong> while preventing cross-tenant leakage.'
        },
        'instamail-token-surface': {
            id: 'instamail-tokens-3d',
            mode: 'surface',
            palette: 'thermal',
            kicker: '5D MIME Boilerplate Stripping · 68.2% Token Overhead Cut (94.8% Draft Acceptance)',
            title: '3D Thread Reply Depth × Noise Stripper Pipeline × Token & RAM Compression',
            axes: {
                xLabel: 'Email Thread Depth (1 → 20 Replies)', xShort: 'Reply Chain',
                yLabel: 'Signature & Legal Quote Bloat (%)', yShort: 'Raw Noise %',
                zLabel: 'Context Signal Density (30% → 98%)', zShort: 'Signal Density',
                t4Label: 'MIME Sanitization Engine (Raw Dump → Sliding 512t Clean)',
                d5Label: 'Draft Acceptance Rate', d5Short: 'Draft Quality'
            },
            d5MinLabel: 'Token Bloat', d5MaxLabel: '68.2% Stripped',
            camera: { yaw: 0.70, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => `Token Savings: ${(t * 68.2).toFixed(1)}% Stripped (512-Token Chunking)`,
            buildGrid: (t4) => buildSurfaceGrid(8, 6, (ux, uy) => {
                const rawSig = 0.75 - 0.42 * uy - 0.14 * ux;
                const val = clamp(lerp(rawSig, 0.95 - 0.04 * uy, t4), 0.15, 0.98);
                return {
                    z: lerp(-0.6, 0.68, val),
                    c5: val,
                    title: `${Math.round(1 + ux * 19)} Replies · ${Math.round(20 + uy * 75)}% Quote Noise`,
                    html: `Signal Purity: <b>${(val * 100).toFixed(1)}%</b><br>Draft Acceptance: <b>94.8% HITL</b>`
                };
            }),
            insight: 'Stripping quoted chains and HTML disclaimers before chunking eliminates <strong>68.2% of LLM token bloat</strong> and fuels <strong>94.8% human draft acceptance</strong>.'
        },

        // =====================================================================
        // 8. Jericho AI Multi-Cloud — 5 Clouds · 38.4% Savings · <200ms Healing
        // =====================================================================
        'jericho-cloud-arbitrage': {
            id: 'jericho-bars-3d',
            mode: 'bars3d',
            palette: 'thermal',
            kicker: '5D FinOps Cost Arbitrage · AWS, Azure, GCP, IBM Cloud & OCI (38.4% Average Savings)',
            title: 'Unoptimized Spend vs AI-Swarm Spot Arbitrage & Rightsized Clusters Across 5 Clouds',
            axes: {
                xLabel: 'Cloud Fabric (AWS · Azure · GCP · IBM · OCI)', xShort: '5 Clouds',
                yLabel: 'Pre-Swarm Waste vs Rightsized Production', yShort: 'FinOps Mode',
                zLabel: 'Normalized Compute Spend ($/hr Index)', zShort: 'Spend Index',
                t4Label: 'Autonomous Rightsizing Progress (0% → 38.4% Cut)',
                d5Label: 'Idle GPU/Pod Waste Exposure', d5Short: 'Waste Risk'
            },
            d5MinLabel: 'Lean Rightsized', d5MaxLabel: 'Bloated Idle',
            camera: { yaw: 0.70, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => `Autonomous Spend Cut: ${(t * 38.4).toFixed(1)}% Saved Across 5 Clouds`,
            buildBars: (t4) => {
                const clouds = ['AWS EKS', 'Azure AKS', 'GCP GKE', 'IBM Cloud', 'Oracle OCI'];
                const baseCost = [0.95, 0.84, 0.78, 0.68, 0.62];
                const bars = [];
                clouds.forEach((cl, i) => {
                    const x = lerp(-0.8, 0.8, i / 4);
                    const raw = baseCost[i];
                    const opt = raw * (1 - 0.384 * t4);
                    bars.push({
                        x, y: -0.42, w: 0.22, d: 0.24,
                        zTop: lerp(-0.55, 0.66, raw), c5: clamp(raw, 0.3, 0.96),
                        tag: '', title: `${cl} Baseline Spend`,
                        html: `Baseline Cloud Cost: <b>100% Index</b> (Overprovisioned Pods)`
                    });
                    bars.push({
                        x, y: 0.42, w: 0.22, d: 0.24,
                        zTop: lerp(-0.55, 0.66, opt), c5: clamp(0.18 + 0.25 * (1 - t4), 0.1, 0.6),
                        tag: t4 > 0.7 ? `-38%` : '', title: `${cl} AI-Swarm Rightsized`,
                        html: `Net Saving: <b>-${(38.4 * t4).toFixed(1)}% Cost Arbitrage</b> via live spot bidding`
                    });
                });
                return bars;
            },
            insight: 'Multi-agent GenAI workers continuously arbitrage spot capacity and rightsize Kubernetes pods across <strong>5 clouds</strong> for a verified <strong>38.4% spend reduction</strong>.'
        },
        'jericho-swarm-healing': {
            id: 'jericho-swarm-3d',
            mode: 'topology3d',
            palette: 'cyber',
            kicker: '5D Self-Healing Multi-Cloud Mesh (<200ms Fault Detection · 99.99% SLA)',
            title: 'Autonomous AI Agent Swarm Migrating Degraded Pods Across 5 Cloud Providers',
            axes: {
                xLabel: 'Cloud Region Mesh X', xShort: 'Region X',
                yLabel: 'Failover Plane Y', yShort: 'Plane Y',
                zLabel: 'Cluster SLA Health (%)', zShort: 'SLA Health',
                t4Label: 'Fault Lifecycle (Failover Shock → <200ms Recovery)',
                d5Label: 'Failover Velocity', d5Short: 'Healing Speed'
            },
            d5MinLabel: 'Node Degraded', d5MaxLabel: '99.99% Healed',
            camera: { yaw: 0.64, pitch: 0.42, zoom: 1.02 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.45 ? 'Chaos Node Alert Detected!' : 'AI Swarm Failover Settled (<200ms · 99.99% SLA)',
            buildGraph: (t4) => {
                const healed = t4 >= 0.45;
                return {
                    nodes: [
                        { id: 'swarm', x: 0, y: 0, z: 0.52, c5: 0.96, r5: 14, highlight: true, tag: 'GenAI Swarm Core', title: 'Autonomous Swarm Brain', html: 'Sub-200ms workload telemetry & zero-lock-in routing.' },
                        { id: 'aws', x: -0.82, y: -0.52, z: healed ? 0.26 : -0.25, c5: healed ? 0.85 : 0.12, r5: 11, tag: healed ? 'AWS Healthy' : 'AWS Alert!', title: 'AWS Region', html: healed ? 'Auto-recovered in <200ms' : 'Transient AZ pressure detected' },
                        { id: 'azure', x: 0.82, y: -0.52, z: 0.28, c5: 0.86, r5: 11, tag: 'Azure AKS', title: 'Azure Fabric', html: 'Absorbs burst inference traffic cleanly.' },
                        { id: 'gcp', x: 0.85, y: 0.48, z: 0.34, c5: 0.92, r5: 11, tag: 'GCP GKE', title: 'GCP Fabric', html: 'GPU Inference Spot Nodes Active.' },
                        { id: 'ibm', x: -0.82, y: 0.50, z: 0.22, c5: 0.80, r5: 10, tag: 'IBM + OCI', title: 'IBM & Oracle Clouds', html: 'Hybrid sovereign failover reserve.' }
                    ],
                    edges: [
                        { from: 'aws', to: 'swarm', c5: healed ? 0.85 : 0.15, blocked: !healed, speed: 1.6 },
                        { from: 'swarm', to: 'azure', c5: 0.88, width: 2.6, speed: 1.5 },
                        { from: 'swarm', to: 'gcp', c5: 0.94, width: 2.8, speed: 1.6 },
                        { from: 'swarm', to: 'ibm', c5: 0.80, speed: 1.2 }
                    ]
                };
            },
            insight: 'Eliminates vendor lock-in: when an availability zone degrades, the swarm reroutes live Kubernetes workloads cleanly inside <strong>&lt;200ms</strong>.'
        },

        // =====================================================================
        // 9. Petroski Physio — Clinical-to-Marketing Zero-Backflow Diode
        // =====================================================================
        'petroski-diode-topology': {
            id: 'petroski-diode-3d',
            mode: 'topology3d',
            palette: 'safety',
            kicker: '5D Strict One-Way Governance Diode · Zero Clinical Backflow Architecture',
            title: '1-Click Slack Therapist Approval -> Identity Match -> Read-Only Marketing Shoot Board',
            axes: {
                xLabel: 'Clinical Source → Marketing Sink', xShort: 'Governance X',
                yLabel: 'Board / Identity Lane', yShort: 'Lane Y',
                zLabel: 'Compliance Audit Isolation', zShort: 'HIPAA Safe',
                t4Label: 'Workflow Approval Trigger State',
                d5Label: 'Direction Policy (Allow Fwd / Block Rev)', d5Short: 'Diode Rule'
            },
            d5MinLabel: 'Backflow Blocked', d5MaxLabel: 'Approved 1-Way',
            camera: { yaw: 0.62, pitch: 0.40, zoom: 1.02 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.5 ? 'Awaiting 1-Click Therapist DM' : 'Approved Forward · Reverse Clinical Write Blocked (0 Backflow)',
            buildGraph: (t4) => ({
                nodes: [
                    { id: 'crm', x: -0.90, y: 0, z: 0.30, c5: 0.95, r5: 13, highlight: true, tag: 'Clinical Board', title: 'Clinical Patient Records', html: '100% auditable, zero marketing schema pollution.' },
                    { id: 'id', x: -0.35, y: -0.45, z: 0.20, c5: 0.82, r5: 9, tag: 'Sheets Match', title: 'Identity Resolution', html: 'Deterministic therapist-athlete matching.' },
                    { id: 'slack', x: -0.25, y: 0.45, z: 0.45, c5: 0.90, r5: 12, tag: '1-Click Slack', title: 'Interactive Slack DM', html: 'Zero-friction approval breaks 24h reminder loops.' },
                    { id: 'gate', x: 0.30, y: 0, z: 0.52 * (0.4 + 0.6 * t4), c5: 0.98, r5: 13, highlight: true, tag: 'Diode (0 Backflow)', title: 'One-Way Write Shield', html: 'Direct field map on creation; zero fragile mirrors.' },
                    { id: 'mkt', x: 0.90, y: 0, z: 0.32, c5: 0.72, r5: 11, tag: 'Marketing Shoot', title: 'Monday Media Board', html: 'Strict view-only downstream athlete schedule.' }
                ],
                edges: [
                    { from: 'crm', to: 'id', c5: 0.88, speed: 1.2 },
                    { from: 'id', to: 'slack', c5: 0.9, speed: 1.3 },
                    { from: 'slack', to: 'gate', c5: 0.95, width: 2.8, speed: 1.4 },
                    { from: 'gate', to: 'mkt', c5: 0.98, width: 2.8, speed: 1.4 },
                    { from: 'mkt', to: 'crm', blocked: true, arch: -0.28, speed: 0.8 }
                ]
            }),
            insight: 'Replaces fragile bidirectional mirrors with direct creation-time field mapping, guaranteeing <strong>zero reverse write-back</strong> into sensitive clinical health boards.'
        },
        'petroski-friction-surface': {
            id: 'petroski-friction-3d',
            mode: 'surface',
            palette: 'cyber',
            kicker: '5D Therapist Interruptions vs Deterministic Automation Throughput',
            title: '3D Athlete Rehab Volume × Media Request Frequency × Clinical Disruption Saved',
            axes: {
                xLabel: 'Active Rehab Athletes (10 → 120)', xShort: 'Athletes',
                yLabel: 'Weekly Filming Requests (2 → 25)', yShort: 'Media Demand',
                zLabel: 'Approval Velocity & Audit Certainty (%)', zShort: 'Efficiency %',
                t4Label: 'Manual Reminder Chasing vs 1-Click Deterministic Engine',
                d5Label: 'Clinical Focus Preserved', d5Short: 'Focus Score'
            },
            d5MinLabel: 'Manual Lag', d5MaxLabel: '1-Click Instant',
            camera: { yaw: 0.70, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.45 ? 'Legacy Email Tag Delays' : '100% Deterministic 1-Click Approval',
            buildGrid: (t4) => buildSurfaceGrid(8, 6, (ux, uy) => {
                const eff = clamp(lerp(0.65 - 0.32 * uy - 0.1 * ux, 0.99 - 0.02 * uy, t4), 0.18, 0.995);
                return {
                    z: lerp(-0.6, 0.68, eff),
                    c5: eff,
                    title: `${Math.round(10 + ux * 110)} Athletes`,
                    html: `Efficiency: <b>${(eff * 100).toFixed(1)}%</b><br>Backflow Writes: <b>0 (Protected)</b>`
                };
            }),
            insight: 'Physical therapists grant filming clearance with <strong>1 click in Slack</strong>, terminating reminder loops automatically while adding zero CRM columns.'
        },

        // =====================================================================
        // 10. ProspectIntelligence — Explicit Gemini 2.5 Caching (90%+ Cost Cut)
        // =====================================================================
        'prospect-cache-surface': {
            id: 'prospect-cache-3d',
            mode: 'surface',
            palette: 'cyber',
            kicker: '5D Google Gemini 2.5 Pro Explicit Caching (/v1beta/cachedContents · 75-Msg Guard)',
            title: '3D Prospect Context Payload (100K+ Tokens) × Turn Count (1 → 75) × Cost Reduction',
            axes: {
                xLabel: 'Conversation Turns (1 → 75 SQL Cap)', xShort: 'Chat Turns',
                yLabel: 'Static Prospect Payload (20K → 120K Tokens)', yShort: 'Payload Tokens',
                zLabel: 'Cumulative Token Savings (0% → 92%)', zShort: 'Cost Saved %',
                t4Label: 'Router State (Brute-Force Resubmit → Explicit Cache)',
                d5Label: 'Sub-840ms Cache Hit Efficiency', d5Short: 'Cache Gain'
            },
            d5MinLabel: '100% Resubmit Cost', d5MaxLabel: '90%+ Saved (<840ms)',
            camera: { yaw: 0.72, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => `4-Case Router: ${(t * 91.4).toFixed(1)}% Cost Saved (75-Msg SQL Cap)`,
            buildGrid: (t4) => buildSurfaceGrid(8, 6, (ux, uy) => {
                const turns = Math.round(1 + ux * 74);
                const savings = clamp(lerp(0.05, 0.92 * (1 - 0.85 / Math.max(1.5, turns)), t4) + 0.04 * uy * t4, 0.05, 0.94);
                return {
                    z: lerp(-0.6, 0.68, savings),
                    c5: savings,
                    title: `Turn #${turns} · ${Math.round(20 + uy * 100)}K Payload`,
                    html: `Cost Savings vs Resubmit: <b>${(savings * 100).toFixed(1)}%</b><br>SHA-256 Drift Guard: <b>Active</b>`
                };
            }),
            insight: 'Static 100K+ LinkedIn/CRM payloads upload once via SHA-256 drift fingerprinting, slashing per-turn unit cost by <strong>90%+</strong> under a hard <strong>75-message Postgres cap</strong>.'
        },
        'prospect-latency-bars': {
            id: 'prospect-bars-3d',
            mode: 'bars3d',
            palette: 'safety',
            kicker: '5D Request Execution Profiling (<840ms Cached Turn vs 8.5s Brute-Force Prefill)',
            title: 'Turn Latency Decomposition Across Query Hydration, Hash Drift & Gemini Decode',
            axes: {
                xLabel: 'Turn Milestone (T1 Upload · T2 · T10 · T25 · T50)', xShort: 'Turn Milestones',
                yLabel: 'Brute-Force Context vs Explicit Cache', yShort: 'Cache Mode',
                zLabel: 'Response Time Efficiency (Fast = Taller Safe)', zShort: 'Speed Gain',
                t4Label: 'Cache Hit State Progression',
                d5Label: 'Sub-Second Target (<840ms)', d5Short: 'Latency Score'
            },
            d5MinLabel: 'Slow Re-Upload', d5MaxLabel: '<840ms Cached',
            camera: { yaw: 0.70, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.35 ? 'Turn 1: SHA-256 Cache Seed' : 'Explicit Cache Hit (<840ms Server-Side)',
            buildBars: (t4) => {
                const turns = ['Turn 1 Seed', 'Turn 5 Hit', 'Turn 15 Hit', 'Turn 40 Hit', 'Turn 75 Cap'];
                const bars = [];
                turns.forEach((tn, i) => {
                    const x = lerp(-0.8, 0.8, i / 4);
                    const bruteSpeed = 0.16;
                    const cacheSpeed = i === 0 ? lerp(0.18, 0.45, t4) : lerp(0.25, 0.96, t4);
                    bars.push({
                        x, y: -0.42, w: 0.22, d: 0.24, zTop: lerp(-0.55, 0.66, bruteSpeed), c5: 0.15,
                        tag: '~8.2s', title: `${tn} (Brute-Force)`, html: `Full 100K+ token re-prefill every turn: ~8,200ms.`
                    });
                    bars.push({
                        x, y: 0.42, w: 0.22, d: 0.24, zTop: lerp(-0.55, 0.66, cacheSpeed), c5: clamp(cacheSpeed, 0.2, 0.98),
                        tag: i === 0 ? 'Warm' : '<840ms', title: `${tn} (Explicit Cache)`, html: `SHA-256 match routes straight to cached token state (<840ms).`
                    });
                });
                return bars;
            },
            insight: 'Server-side caching bypasses repeated context ingestion cleanly unless a <strong>SHA-256 CRM hash drift</strong> invalidates the record.'
        },

        // =====================================================================
        // 11. Qira AI — 468+ 3D Facial Landmarks & Cloud Run Autoscaling
        // =====================================================================
        'qira-facemesh-5d': {
            id: 'qira-mesh-5d',
            mode: 'scatter',
            palette: 'plasma',
            kicker: '5D MediaPipe Biometric Facial Topology (468+ Landmarks · Morphological Analysis)',
            title: '3D Facial Mesh Contour Clusters × Landmark Articulation × Morphological Precision',
            axes: {
                xLabel: 'Cranial Width Axis (-X → +X)', xShort: 'Facial X',
                yLabel: 'Depth Nose Bridge → Ears (Y)', yShort: 'Profile Depth Y',
                zLabel: 'Vertical Forehead → Chin (Z)', zShort: 'Height Z',
                t4Label: 'Expression & Yaw Articulation (Neutral → Animated)',
                d5Label: 'Mesh Density & Symmetry Confidence', d5Short: 'Mesh Clarity'
            },
            d5MinLabel: 'Edge Contour', d5MaxLabel: 'Core Anchor Point',
            camera: { yaw: 0.45, pitch: 0.30, zoom: 1.06 },
            defaultT4: 0.5,
            formatT4: (t) => `Digital Twin Mesh Yaw/Expression Frame: ${Math.round((t - 0.5) * 30)}°`,
            buildPoints: (t4) => {
                const rot = (t4 - 0.5) * 0.45;
                const anchors = [
                    { name: 'Forehead Crown', x: 0, y: 0.1, z: 0.58, r: 9, c5: 0.85 },
                    { name: 'Left Temple', x: -0.58, y: 0.25, z: 0.32, r: 7, c5: 0.62 },
                    { name: 'Right Temple', x: 0.58, y: 0.25, z: 0.32, r: 7, c5: 0.62 },
                    { name: 'Left Iris Landmark', x: -0.26, y: -0.22, z: 0.22, r: 11, c5: 0.98 },
                    { name: 'Right Iris Landmark', x: 0.26, y: -0.22, z: 0.22, r: 11, c5: 0.98 },
                    { name: 'Nasal Bridge Apex', x: 0, y: -0.46, z: 0.08, r: 12, c5: 0.95 },
                    { name: 'Left Cheekbone', x: -0.44, y: -0.10, z: -0.04, r: 8, c5: 0.74 },
                    { name: 'Right Cheekbone', x: 0.44, y: -0.10, z: -0.04, r: 8, c5: 0.74 },
                    { name: 'Mouth Left Corner', x: -0.22, y: -0.28, z: -0.26 + Math.sin(t4 * Math.PI) * 0.05, r: 8, c5: 0.90 },
                    { name: 'Mouth Right Corner', x: 0.22, y: -0.28, z: -0.26 + Math.sin(t4 * Math.PI) * 0.05, r: 8, c5: 0.90 },
                    { name: 'Jawline Chin Apex', x: 0, y: -0.15, z: -0.55, r: 9, c5: 0.78 }
                ];
                return anchors.map(a => {
                    const rx = a.x * Math.cos(rot) - a.y * Math.sin(rot);
                    const ry = a.x * Math.sin(rot) + a.y * Math.cos(rot);
                    return {
                        x: rx, y: ry, z: a.z, c5: a.c5, r5: a.r,
                        highlight: a.r >= 11, tag: a.r >= 11 ? a.name.split(' ')[0] : '',
                        title: a.name,
                        html: `468+ Vertex Mesh Anchor · Sub-ms MediaPipe Extraction`
                    };
                });
            },
            insight: 'Sub-millisecond <strong>468+ facial vertex mapping</strong> drives avatar expressions alongside bidirectional <strong>EN↔RU neural translation</strong>.'
        },
        'qira-autoscale-surface': {
            id: 'qira-scale-3d',
            mode: 'surface',
            palette: 'cyber',
            kicker: '5D Cloud Run ASGI Scaling · <100ms Cached Neural TTS · 1 → 24 Instances',
            title: '3D Active Avatar Sessions × TTS Audio Hash Cache Hit Rate × Response Speed',
            axes: {
                xLabel: 'Cloud Run Containers (1 → 24 Instances)', xShort: 'Instances',
                yLabel: 'TTS Hash Cache Hit Ratio (20% → 95%)', yShort: 'TTS Cache Hit',
                zLabel: 'Sub-100ms Service Delivery (%)', zShort: '<100ms Rate',
                t4Label: 'Concurrency Spike (Quiet → Global Surge)',
                d5Label: '99.98% Cloud Availability', d5Short: 'SLA Health'
            },
            d5MinLabel: 'Cold Cache', d5MaxLabel: '<100ms CDN Hit',
            camera: { yaw: 0.70, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => `Autoscaler Active: ${1 + Math.round(t * 23)} / 24 Cloud Run Instances`,
            buildGrid: (t4) => buildSurfaceGrid(8, 6, (ux, uy) => {
                const hit = 0.2 + 0.75 * uy;
                const inst = lerp(0.45, 0.99, t4) * (0.65 + 0.35 * ux);
                const perf = clamp(0.42 * hit + 0.58 * inst, 0.18, 0.998);
                return {
                    z: lerp(-0.6, 0.68, perf),
                    c5: perf,
                    title: `${Math.round(1 + ux * 23)} Instances · ${Math.round(hit * 100)}% Hit`,
                    html: `Containers: <b>${Math.round(1 + ux * 23)}</b><br>Latency Target: <b>${perf > 0.7 ? '<100ms Cached TTS' : '~240ms Synthesis'}</b>`
                };
            }),
            insight: 'Intelligent CDN audio hashing + zero-downtime GCP Cloud Run autoscaling (<strong>1→24 instances</strong>) holds <strong>99.98% uptime</strong> during live avatar peaks.'
        },

        // =====================================================================
        // 12. QPharma Data Lake — 10M+ Daily Records · 99.98% SLA · AWS Glue
        // =====================================================================
        'qpharma-etl-surface': {
            id: 'qpharma-etl-3d',
            mode: 'surface',
            palette: 'cyber',
            kicker: '5D Serverless AWS Glue & S3 Data Lake (10M+ Daily Records · 99.98% SLA)',
            title: '3D Trial Record Volume (1M → 10M+) × Partition Tuning × Time-to-Insight Gain',
            axes: {
                xLabel: 'Daily Clinical Rows (1M → 10M+)', xShort: 'Records/Day',
                yLabel: 'S3 Partition Granularity', yShort: 'Partitions',
                zLabel: 'Researcher Time-to-Insight Speedup (%)', zShort: 'Speedup %',
                t4Label: 'Pipeline Evolution (Spreadsheets → PySpark Event Lake)',
                d5Label: '21 CFR Part 11 Integrity', d5Short: 'GxP Quality'
            },
            d5MinLabel: 'Manual Excel', d5MaxLabel: '65% Faster Insight',
            camera: { yaw: 0.72, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => `Pipeline Optimization: ${(t * 65).toFixed(0)}% Faster Time-to-Insight (10M+ Daily)`,
            buildGrid: (t4) => buildSurfaceGrid(8, 6, (ux, uy) => {
                const gain = clamp(lerp(0.22 - 0.1 * ux, 0.82 + 0.14 * uy + 0.04 * ux, t4), 0.1, 0.998);
                return {
                    z: lerp(-0.6, 0.68, gain),
                    c5: gain,
                    title: `${(1 + ux * 9).toFixed(1)}M Records / Day`,
                    html: `Insight Gain: <b>+${(gain * 65).toFixed(1)}% Speedup</b><br>Compliance: <b>HIPAA · 21 CFR Part 11 · GxP</b>`
                };
            }),
            insight: 'Event-driven Lambda + <strong>AWS Glue PySpark ETL</strong> cleans <strong>10M+ daily multi-center trial records</strong> into partitioned S3 tiers with 99.98% uptime.'
        },
        'qpharma-lake-layers': {
            id: 'qpharma-bars-3d',
            mode: 'bars3d',
            palette: 'safety',
            kicker: '5D Regulated Pharma Medallion Refinement · Raw Trial -> Curated JupyterHub',
            title: 'Daily Schema Conformance & Record Quality Across Lakehouse Zones',
            axes: {
                xLabel: 'Pipeline Zone (Raw → Lambda → PySpark → Curated → ML)', xShort: 'Lake Zones',
                yLabel: 'Volume vs Conformance Index', yShort: 'Metric',
                zLabel: 'Data Readiness & Audit Score', zShort: 'Quality %',
                t4Label: 'ETL Batch Stage (Ingest → Audited Research)',
                d5Label: 'GxP Compliance Readiness', d5Short: 'Audit Ready'
            },
            d5MinLabel: 'Unvalidated Raw', d5MaxLabel: '99.98% GxP Ready',
            camera: { yaw: 0.70, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => `Medallion Cleanliness: ${(52 + t * 47.9).toFixed(2)}% Audited Yield`,
            buildBars: (t4) => {
                const stages = ['Raw CSV/APIs', 'Lambda Trigger', 'Glue PySpark', 'S3 Curated', 'JupyterHub ML'];
                const bars = [];
                stages.forEach((st, i) => {
                    const x = lerp(-0.82, 0.82, i / 4);
                    const q = clamp(0.35 + (i / 4) * 0.64 * (0.3 + 0.7 * t4), 0.25, 0.998);
                    bars.push({
                        x, y: 0, w: 0.24, d: 0.34, zTop: lerp(-0.55, 0.66, q), c5: q,
                        tag: `${(q * 100).toFixed(0)}%`, title: st,
                        html: `Stage Quality: <b>${(q * 100).toFixed(2)}%</b> · IAM & Audit Enforced`
                    });
                });
                return bars;
            },
            insight: 'Every trial record passes IAM role governance and Pandas/PySpark schema validation before reaching clinician <strong>JupyterHub</strong> sandboxes.'
        },

        // =====================================================================
        // 13. Ranbval Conversations — 6 Channels -> Single Context Layer
        // =====================================================================
        'ranbval-omnichannel-5d': {
            id: 'ranbval-omni-5d',
            mode: 'scatter',
            palette: 'cyber',
            kicker: '5D Single Context Layer · Merging 6 Platforms (Pinecone + Supabase PG <100ms)',
            title: 'Unified Client Semantic Memory Embedding Space Across All 6 Messaging Channels',
            axes: {
                xLabel: 'Client Relationship Timeline', xShort: 'History Axis',
                yLabel: 'Intent Topic Cluster (Specs / Billing / Feedback)', yShort: 'Topic Axis',
                zLabel: 'Sub-100ms Context Retrieval Relevance', zShort: 'Context Fit',
                t4Label: 'Fragmented 6-App Silos → Merged Single Context Layer',
                d5Label: 'Origin Channel (LI / UW / FV / FB / WA / Mail)', d5Short: 'Channel Origin'
            },
            d5MinLabel: 'Scattered Silo', d5MaxLabel: 'Unified Context Hub',
            camera: { yaw: 0.65, pitch: 0.42, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.4 ? '6 Disconnected Platforms (Context Lost)' : 'Single Context Layer Synced (<100ms Pinecone Retrieval)',
            buildPoints: (t4) => {
                const chans = [
                    { name: 'LinkedIn Outreach', col: 0.20, ox: -0.65, oy: -0.60 },
                    { name: 'Upwork Contracts', col: 0.38, ox: 0.70, oy: -0.55 },
                    { name: 'Fiverr Orders', col: 0.52, ox: -0.70, oy: 0.55 },
                    { name: 'WhatsApp Voice/Text', col: 0.72, ox: 0.65, oy: 0.60 },
                    { name: 'Facebook Messenger', col: 0.85, ox: 0.05, oy: -0.75 },
                    { name: 'Enterprise Email', col: 0.96, ox: 0.0, oy: 0.78 }
                ];
                const pts = [];
                chans.forEach((ch, idx) => {
                    const merge = clamp(t4, 0, 1);
                    const px = lerp(ch.ox, (idx - 2.5) * 0.14, merge);
                    const py = lerp(ch.oy, Math.sin(idx) * 0.14, merge);
                    const pz = lerp(-0.35, 0.58, merge);
                    pts.push({
                        x: px, y: py, z: pz, c5: ch.col, r5: lerp(8, 12, merge),
                        highlight: merge > 0.7, tag: ch.name.split(' ')[0],
                        title: ch.name,
                        html: `1D Status: <b>Unified into Single Context Layer</b><br>Search SLA: <b>&lt;100ms Pinecone Vector Recall</b>`
                    });
                });
                return pts;
            },
            insight: 'Scrub 4D Unification to watch scattered histories across <strong>LinkedIn, Upwork, Fiverr, WhatsApp, Facebook & Email</strong> collapse into one client thread.'
        },
        'ranbval-conv-hub': {
            id: 'ranbval-conv-topology',
            mode: 'topology3d',
            palette: 'plasma',
            kicker: '5D Dual-Engine Context Graph · Strict .ranbval Zero-.env Architecture',
            title: 'FastAPI Ingestion Engine Unifying Supabase PostgreSQL + Pinecone Vector Memory',
            axes: {
                xLabel: 'Channel -> Context Engine -> Memory', xShort: 'Flow X',
                yLabel: 'Platform Stream Lane', yShort: 'Channels Y',
                zLabel: 'Sub-100ms Sync Guarantee', zShort: 'Latency Z',
                t4Label: 'Message Unification Stream',
                d5Label: 'Storage Tier Role', d5Short: 'Engine Tier'
            },
            d5MinLabel: 'External Webhook', d5MaxLabel: 'Context Core (<100ms)',
            camera: { yaw: 0.62, pitch: 0.40, zoom: 1.02 },
            defaultT4: 1.0,
            formatT4: (t) => `Active Channels Merged: ${Math.max(1, Math.round(t * 6))} / 6 Platforms`,
            buildGraph: (t4) => ({
                nodes: [
                    { id: 'li', x: -0.88, y: -0.55, z: 0.18, c5: 0.45, r5: 8, tag: 'LI / UW / FV', title: 'Freelance & Pro Social', html: 'LinkedIn, Upwork, Fiverr webhooks' },
                    { id: 'wa', x: -0.88, y: 0.55, z: 0.18, c5: 0.82, r5: 8, tag: 'WA / FB / Mail', title: 'Direct Messaging', html: 'WhatsApp, Facebook & SMTP Streams' },
                    { id: 'core', x: -0.05, y: 0, z: 0.50 * (0.4 + 0.6 * t4), c5: 0.96, r5: 14, highlight: true, tag: 'Context Engine', title: 'FastAPI Unifier', html: 'Zero .env tolerance (.ranbval standard)' },
                    { id: 'supa', x: 0.85, y: -0.46, z: 0.34, c5: 0.72, r5: 11, tag: 'Supabase PG', title: 'Relational Client DB', html: 'Structured profiles, tasks & files' },
                    { id: 'pine', x: 0.85, y: 0.46, z: 0.56, c5: 0.92, r5: 12, tag: 'Pinecone <100ms', title: 'Semantic AI Memory', html: 'Cross-chat meaning recall in <100ms' }
                ],
                edges: [
                    { from: 'li', to: 'core', c5: 0.55, speed: 1.3 },
                    { from: 'wa', to: 'core', c5: 0.85, speed: 1.4 },
                    { from: 'core', to: 'supa', c5: 0.75, width: 2.6, speed: 1.3 },
                    { from: 'core', to: 'pine', c5: 0.96, width: 3.0, speed: 1.6 }
                ]
            }),
            insight: 'Pairs dual-repository Docker isolation with strict zero-`.env` configuration so every client interaction lands in both Supabase and Pinecone simultaneously.'
        },

        // =====================================================================
        // 14. Ranbval-Core — Zero-Trust Microservices IDP (100% Coverage)
        // =====================================================================
        'ranbval-core-mesh': {
            id: 'ranbval-core-3d',
            mode: 'topology3d',
            palette: 'safety',
            kicker: '5D Zero-Trust Internal Developer Platform (AES-GCM Envelopes + ASGI Middleware)',
            title: '3D Client Payload -> Cryptographic Gateway -> Correlation Tracer -> Core Services',
            axes: {
                xLabel: 'Zero-Trust Wire Hop', xShort: 'Security Hop',
                yLabel: 'Microservice Plane', yShort: 'Service Mesh',
                zLabel: 'Cryptographic Isolation (Zero Plaintext)', zShort: 'Zero Plaintext',
                t4Label: 'Envelope Lifecycle (Encrypt → ASGI Unwrap → Trace)',
                d5Label: 'Zero-Trust Enforcement', d5Short: 'Trust Grade'
            },
            d5MinLabel: 'Legacy Sprawl', d5MaxLabel: 'SV 10/10 Zero-Trust',
            camera: { yaw: 0.62, pitch: 0.40, zoom: 1.02 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.45 ? 'AES-GCM Envelope Sealed on Client Wire' : 'ASGI Auto-Decrypt + Correlation Trace Validated (0 Plaintext Exposure)',
            buildGraph: (t4) => ({
                nodes: [
                    { id: 'cli', x: -0.90, y: 0, z: 0.25, c5: 0.82, r5: 10, tag: 'AES-GCM Packet', title: 'Encrypted Envelope', html: 'AES-GCM / ChaCha20 sealed; 0 plaintext bytes on wire.' },
                    { id: 'gw', x: -0.15, y: 0, z: 0.56 * (0.4 + 0.6 * t4), c5: 0.98, r5: 15, highlight: true, tag: 'ASGI Auto-Decrypt', title: 'Ranbval-Core IDP Runtime', html: 'Unified correlation trace + automatic schema validation.' },
                    { id: 'auth', x: 0.82, y: -0.60, z: 0.38, c5: 0.90, r5: 10, tag: 'Auth & KMS', title: 'Secrets & Auth Service', html: 'Shared Python 3.12 runtime guardrails' },
                    { id: 'chat', x: 0.86, y: 0.0, z: 0.46, c5: 0.94, r5: 11, tag: 'Chat Engine', title: 'Conversation Microservice', html: 'Scaffolded identically via ranbval create CLI' },
                    { id: 'med', x: 0.82, y: 0.60, z: 0.34, c5: 0.86, r5: 10, tag: 'Media Vault', title: 'Media Pipeline Service', html: 'Automated CI contract drift blocking' }
                ],
                edges: [
                    { from: 'cli', to: 'gw', c5: 0.95, width: 3.0, speed: 1.4 },
                    { from: 'gw', to: 'auth', c5: 0.90, width: 2.4, speed: 1.3 },
                    { from: 'gw', to: 'chat', c5: 0.96, width: 2.8, speed: 1.5 },
                    { from: 'gw', to: 'med', c5: 0.88, width: 2.4, speed: 1.3 }
                ]
            }),
            insight: 'Centralizes payload decryption, distributed tracing IDs, and schema contract validation into <strong>ranbval-core</strong> — bootstrapping compliant services in seconds.'
        },
        'ranbval-core-ci': {
            id: 'ranbval-core-surface',
            mode: 'surface',
            palette: 'cyber',
            kicker: '5D SV 10/10 Hardening Gate · Hard 100% CI Test & Branch Coverage Enforcement',
            title: '3D Service Scaling × CI Regression Gate Strictness × Zero-Drift Stability',
            axes: {
                xLabel: 'Microservice Count (2 → 16 Services)', xShort: 'Services',
                yLabel: 'CI Coverage & Contract Strictness (%)', yShort: 'CI Gate %',
                zLabel: 'Production Stability & Zero-Drift Score', zShort: 'Stability %',
                t4Label: 'Governance Maturation (Ad-Hoc MVP → 100% CI Hard Gate)',
                d5Label: 'Deployment Confidence', d5Short: 'Release Trust'
            },
            d5MinLabel: 'Schema Drift Risk', d5MaxLabel: '100% Branch Lock',
            camera: { yaw: 0.70, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => `CI Branch Lock Threshold: ${Math.round(55 + t * 45)}% Hard Failure Gate`,
            buildGrid: (t4) => buildSurfaceGrid(8, 6, (ux, uy) => {
                const stab = clamp(lerp(0.55 - 0.25 * ux + 0.2 * uy, 0.995 - 0.02 * (1 - uy), t4), 0.22, 0.998);
                return {
                    z: lerp(-0.6, 0.68, stab),
                    c5: stab,
                    title: `${Math.round(2 + ux * 14)} Microservices · ${Math.round(50 + uy * 50)}% CI`,
                    html: `Stability: <b>${(stab * 100).toFixed(1)}%</b> · Contract Drift Blocked Automatically`
                };
            }),
            insight: 'Enforcing a hard <strong>100% branch-coverage & schema regression CI gate</strong> stops breaking API drift before multi-service deployments ever reach wire.'
        },

        // =====================================================================
        // 15. Ranbval Social V2 — 16 Pillars · <15ms Chat · Zero-Trace Auto-Wipe
        // =====================================================================
        'ranbval-pillars-3d': {
            id: 'ranbval-pillars-bars',
            mode: 'bars3d',
            palette: 'cyber',
            kicker: '5D 16-Pillar Super-App Telemetry · <15ms WebSocket Chat (PG + Mongo + Redis)',
            title: '3D Concurrent Delivery Latency & Throughput Across Core Super-App Pillars',
            axes: {
                xLabel: 'Super-App Pillars (Chat / Zero-Trace / AI Proxy / Feed / Arcade)', xShort: 'App Pillars',
                yLabel: 'Polyglot Tier (Redis Edge vs Cold Disk)', yShort: 'Storage Layer',
                zLabel: 'Real-Time Speed Performance (<15ms Score)', zShort: 'Speed Score',
                t4Label: 'User Action Concurrency Surge',
                d5Label: 'Zero-Trace Encryption Overhead', d5Short: 'Fast Crypto'
            },
            d5MinLabel: 'Disk Hop', d5MaxLabel: '<15ms Redis Live',
            camera: { yaw: 0.70, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => `16-Pillar Load: ${Math.round(2 + t * 14)} Pillars Active Simultaneously (<15ms)`,
            buildBars: (t4) => {
                const cols = ['<15ms Chat', 'Zero-Trace Wipe', 'AI Voice Proxy', 'Social Feed', 'Group Arcade'];
                const bars = [];
                cols.forEach((p, i) => {
                    const x = lerp(-0.8, 0.8, i / 4);
                    const perf = clamp(0.86 + (i === 0 ? 0.12 : 0.04) * t4 - i * 0.02, 0.5, 0.99);
                    bars.push({
                        x, y: -0.35, w: 0.22, d: 0.24, zTop: lerp(-0.55, 0.66, perf), c5: perf,
                        tag: i === 0 ? '<15ms' : '', title: `${p} (FastAPI + Redis)`,
                        html: `Pillar SLA: <b>Sub-15ms event responsiveness</b> · React Native Reanimated UI`
                    });
                    bars.push({
                        x, y: 0.35, w: 0.22, d: 0.24, zTop: lerp(-0.55, 0.66, 0.72), c5: 0.64,
                        tag: '', title: `${p} (TOTP + KMS Audit)`,
                        html: `RFC 6238 TOTP 2FA & mTLS hardened storage`
                    });
                });
                return bars;
            },
            insight: 'Uniting <strong>PostgreSQL, MongoDB, and Redis</strong> lets React Native screens render live chat, AI call proxies, and arcade coordination at <strong>&lt;15ms</strong>.'
        },
        'ranbval-ephemeral-decay': {
            id: 'ranbval-wipe-3d',
            mode: 'surface',
            palette: 'safety',
            kicker: '5D Zero-Trace Ephemeral Lifecycle · Cryptographic Auto-Wipe to 0 Residual Bytes',
            title: '3D Post-View Dwell Time × Ephemeral Purge Trigger × Remaining Recoverable Data',
            axes: {
                xLabel: 'Lifecycle Window (Send → Read → Purge Complete)', xShort: 'Timeline',
                yLabel: 'Privacy Strictness Tier', yShort: 'Vault Tier',
                zLabel: 'Encrypted Trace Decay (100% Sealed → 0% Non-Existent)', zShort: 'Trace Data %',
                t4Label: 'Message Read Trigger (Before View → Zero-Trace Wiped)',
                d5Label: 'KMS Cryptographic Purge State', d5Short: 'Zero-Trace Lock'
            },
            d5MinLabel: 'Zero Trace Left', d5MaxLabel: 'Ephemeral Active',
            camera: { yaw: 0.72, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.45 ? 'Phase 1: Sealed in Transit' : 'Phase 2: Auto-Wiped (Zero Trace · 0 Residual Bytes)',
            buildGrid: (t4) => buildSurfaceGrid(8, 6, (ux, uy) => {
                const remain = clamp(ux < 0.35 ? 0.92 : Math.exp(-(ux - 0.35) * lerp(2.2, 10.5, t4) * (0.6 + 0.6 * uy)), 0.01, 0.95);
                return {
                    z: lerp(-0.62, 0.66, remain),
                    c5: clamp(1 - remain, 0.1, 0.98),
                    title: `Zero-Trace T+${Math.round(ux * 60)}s`,
                    html: `Residual Recoverable Data: <b>${(remain * 100).toFixed(1)}%</b><br>Protocol: <b>Zero-Trace V2 Wipe</b>`
                };
            }),
            insight: 'As soon as media or messages finish viewing, cryptographic keys shred cleanly so <strong>zero recoverable forensic traces</strong> persist on client or server.'
        },

        // =====================================================================
        // 16. Seanz Law Firm — EN/ES Bilingual Legal AI + Tri-DB Sync
        // =====================================================================
        'seanz-intake-surface': {
            id: 'seanz-intake-3d',
            mode: 'surface',
            palette: 'plasma',
            kicker: '5D US Immigration Bilingual Intake (EN/ES · 94.2% Completion vs 48h Lag)',
            title: '3D Intake Dialogue Depth (18 Steps) × Bilingual Track × Client Completion Retention',
            axes: {
                xLabel: 'Intake Dialogue Step (1 → 18)', xShort: 'Form Step',
                yLabel: 'Language & Channel (EN/ES · WA/SMS)', yShort: 'EN/ES Channel',
                zLabel: 'Client Retention Rate (42% Manual → 94.2% AI)', zShort: 'Completion %',
                t4Label: 'Response Delay Eliminated (48h Callback → Sub-Second)',
                d5Label: 'Legal Qualification Lift', d5Short: 'Retention Lift'
            },
            d5MinLabel: '48h Drop-off', d5MaxLabel: '94.2% Complete',
            camera: { yaw: 0.70, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => `Intake Completion Rate: ${lerp(42, 94.2, t).toFixed(1)}% (GPT-4 Bilingual)`,
            buildGrid: (t4) => buildSurfaceGrid(8, 6, (ux, uy) => {
                const manualDrop = 0.92 * Math.exp(-0.9 * ux);
                const aiStay = 0.99 - 0.048 * ux - 0.01 * uy;
                const val = clamp(lerp(manualDrop, aiStay, t4), 0.25, 0.995);
                return {
                    z: lerp(-0.6, 0.68, val),
                    c5: val,
                    title: `Step ${Math.round(1 + ux * 17)} · ${uy > 0.5 ? 'Spanish (ES)' : 'English (EN)'}`,
                    html: `Client Retention: <b>${(val * 100).toFixed(1)}%</b><br>Channel: <b>Twilio WhatsApp / SMS</b>`
                };
            }),
            insight: 'Replacing slow 48-hour callbacks with instant <strong>English & Spanish GPT-4 dialogue</strong> over WhatsApp lifts immigration intake completion to <strong>94.2%</strong>.'
        },
        'seanz-tridb-sync': {
            id: 'seanz-tridb-3d',
            mode: 'topology3d',
            palette: 'cyber',
            kicker: '5D LegalTech Tri-Database Commit Mesh · Postgres + Mongo + Sheets -> Looker BI',
            title: 'Twilio Conversational Intake -> GPT-4 Legal Brain -> Atomic Tri-DB & BI Sync',
            axes: {
                xLabel: 'Pipeline Flow', xShort: 'Pipeline X',
                yLabel: 'Persistence Sink', yShort: 'Storage Y',
                zLabel: 'Schema Consistency (Ruff CI Guarded)', zShort: 'Consistency Z',
                t4Label: 'Legal Dossier Commit Pulse',
                d5Label: 'Tri-DB Fanout Health', d5Short: 'Sync Integrity'
            },
            d5MinLabel: 'Pending Parse', d5MaxLabel: 'Tri-DB Committed',
            camera: { yaw: 0.62, pitch: 0.40, zoom: 1.02 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.5 ? 'GPT-4 Structuring Legal Answers' : 'Tri-DB + Looker Studio Synced Atomically',
            buildGraph: (t4) => ({
                nodes: [
                    { id: 'tw', x: -0.90, y: 0, z: 0.20, c5: 0.72, r5: 10, tag: 'Twilio WA/SMS', title: 'Omnichannel Client Chat', html: 'EN/ES live client intake session.' },
                    { id: 'gpt', x: -0.22, y: 0, z: 0.48 * (0.4 + 0.6 * t4), c5: 0.92, r5: 14, highlight: true, tag: 'GPT-4 + FastAPI', title: 'Bilingual Legal Extractor', html: 'Validates visa eligibility & extracts clean entities.' },
                    { id: 'pg', x: 0.45, y: -0.58, z: 0.34, c5: 0.85, r5: 10, tag: 'PostgreSQL', title: 'Relational Legal Ledger', html: 'Structured case history & attorneys' },
                    { id: 'mg', x: 0.45, y: 0.0, z: 0.22, c5: 0.78, r5: 10, tag: 'MongoDB', title: 'Transcript Archive', html: 'Raw multilingual dialogue logs' },
                    { id: 'sh', x: 0.45, y: 0.58, z: 0.34, c5: 0.82, r5: 10, tag: 'Google Sheets', title: 'Paralegal Ops Sheet', html: 'Zero-training live team tracker' },
                    { id: 'lk', x: 0.94, y: 0.0, z: 0.58, c5: 0.98, r5: 12, tag: 'Looker BI', title: 'Executive Legal KPI BI', html: 'Live intake conversion & attorney load analytics' }
                ],
                edges: [
                    { from: 'tw', to: 'gpt', c5: 0.8, speed: 1.3 },
                    { from: 'gpt', to: 'pg', c5: 0.88, speed: 1.4 },
                    { from: 'gpt', to: 'mg', c5: 0.80, speed: 1.4 },
                    { from: 'gpt', to: 'sh', c5: 0.84, speed: 1.4 },
                    { from: 'pg', to: 'lk', c5: 0.96, width: 2.6, speed: 1.5 },
                    { from: 'sh', to: 'lk', c5: 0.90, speed: 1.2 }
                ]
            }),
            insight: 'Every completed interview populates <strong>PostgreSQL, MongoDB, and paralegal Google Sheets</strong> simultaneously, updating executive <strong>Looker Studio BI</strong> metrics live.'
        },

        // =====================================================================
        // 17. Terry Properties — 150 Properties · 88.5% Reduction · Dual Sync
        // =====================================================================
        'terry-accounting-surface': {
            id: 'terry-scale-3d',
            mode: 'surface',
            palette: 'thermal',
            kicker: '5D Real Estate AI Accounting (20-Property Pilot → 150 Properties · 88.5% Cut)',
            title: '3D Portfolio Scale (20 → 150 Units) × Invoice Volume × Manual Entry Saved (25h → 2.8h/wk)',
            axes: {
                xLabel: 'Managed Portfolio (20 → 150 Properties)', xShort: 'Properties',
                yLabel: 'Monthly Invoices (20 → 150+)', yShort: 'Invoices/mo',
                zLabel: 'Automation Labor Saved (0% → 88.5%)', zShort: 'Hours Saved %',
                t4Label: 'Pilot-to-Enterprise Rollout (20 → 150 Properties)',
                d5Label: 'Zero-Duplicate Precision', d5Short: 'Accuracy %'
            },
            d5MinLabel: '25h/wk Manual', d5MaxLabel: '2.8h Review (100% Cap)',
            camera: { yaw: 0.72, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => `Portfolio Scaled: ${Math.round(20 + t * 130)} Properties · ${(t * 88.5).toFixed(1)}% Labor Cut`,
            buildGrid: (t4) => buildSurfaceGrid(8, 6, (ux, uy) => {
                const val = clamp(lerp(0.18, 0.885 + 0.08 * ux * uy, t4), 0.12, 0.98);
                return {
                    z: lerp(-0.6, 0.68, val),
                    c5: val,
                    title: `${Math.round(20 + ux * 130)} Properties`,
                    html: `Entry Overhead Saved: <b>${(val * 100).toFixed(1)}%</b><br>Invoices Captured: <b>142 / 142 (100%)</b>`
                };
            }),
            insight: 'Scaling smoothly from a 3-week 20-property pilot to <strong>150 US properties</strong> slashed manual data typing from <strong>25 hrs/week down to 2.8 hrs/week</strong>.'
        },
        'terry-reconcile-bars': {
            id: 'terry-bars-3d',
            mode: 'bars3d',
            palette: 'safety',
            kicker: '5D Dual-Ledger Synchronization · Document AI OCR + Buildium + QuickBooks Online',
            title: 'Stage-by-Stage Invoice Capture, Duplicate Hash Shield & Dual-Ledger Match Rate',
            axes: {
                xLabel: 'Pipeline Stage (Gmail/WA → OCR → Dedup → Buildium → QBO)', xShort: 'Stages',
                yLabel: 'Manual Chaos vs Autonomous Sync', yShort: 'Audit Mode',
                zLabel: 'Capture & Duplicate Prevention Integrity', zShort: 'Integrity %',
                t4Label: 'Invoice Batch Validation Pass',
                d5Label: 'Dual-Ledger Consistency', d5Short: 'Sync Parity'
            },
            d5MinLabel: 'Missing Receipt Risk', d5MaxLabel: '100% Synced (0 Dupes)',
            camera: { yaw: 0.70, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.4 ? 'OCR Field Parsing' : '142/142 Invoices Captured · Buildium + QBO Synced (0 Dupes)',
            buildBars: (t4) => {
                const st = ['Gmail/WA Ingest', 'Document AI OCR', 'Duplicate Guard', 'Buildium Sync', 'QuickBooks Sync'];
                return st.map((name, i) => {
                    const x = lerp(-0.82, 0.82, i / 4);
                    const score = clamp(lerp(0.5, 0.992 - i * 0.002, t4), 0.4, 0.998);
                    return {
                        x, y: 0, w: 0.24, d: 0.34, zTop: lerp(-0.55, 0.66, score), c5: score,
                        tag: `${(score * 100).toFixed(0)}%`, title: name,
                        html: `Audit Match: <b>${(score * 100).toFixed(1)}%</b> · Zero Duplicate Contractor Payments`
                    };
                });
            },
            insight: 'Ingests PDFs & receipt photos across Email & WhatsApp, blocks duplicate contractor payouts, and writes simultaneously to <strong>Buildium & QuickBooks Online</strong>.'
        },

        // =====================================================================
        // 18. Transact ULTD — Retell <850ms · 5 Specialists · ISO Amp Savings
        // =====================================================================
        'transact-sip-topology': {
            id: 'transact-sip-3d',
            mode: 'topology3d',
            palette: 'cyber',
            kicker: '5D Voice Merchant Pipeline (<850ms Retell + Twilio Elastic SIP + IRIS CRM)',
            title: 'Live Merchant Call -> Entity Router -> 5-Specialist Warm Transfer / CRM / ISO Amp',
            axes: {
                xLabel: 'Voice Pipeline Stage', xShort: 'Pipeline X',
                yLabel: 'Specialist & FinTech Target', yShort: 'Target Y',
                zLabel: 'Sub-850ms Call Continuity', zShort: 'Zero Drops',
                t4Label: 'Call Negotiation & Transfer State',
                d5Label: 'Warm Transfer & Auto-Provisioning', d5Short: 'Automation %'
            },
            d5MinLabel: '4h Phone Lag', d5MaxLabel: '24/7 <850ms Live',
            camera: { yaw: 0.62, pitch: 0.40, zoom: 1.02 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.45 ? 'Retell Entity Parse (<850ms)' : '100% Auto IRIS CRM + Twilio SIP Warm Transfer',
            buildGraph: (t4) => ({
                nodes: [
                    { id: 'call', x: -0.90, y: 0, z: 0.22, c5: 0.72, r5: 11, tag: 'Merchant Call', title: '24/7 Inbound Merchant', html: 'Instant answer with 0 missed calls.' },
                    { id: 'retell', x: -0.22, y: 0, z: 0.50 * (0.4 + 0.6 * t4), c5: 0.94, r5: 14, highlight: true, tag: 'Retell <850ms', title: 'Conversational AI Router', html: 'Dual-stream audio parsing merchant fee needs.' },
                    { id: 'sip', x: 0.78, y: -0.58, z: 0.44, c5: 0.90, r5: 11, tag: '5 Specialist SIP', title: 'Twilio Elastic SIP', html: 'Warm live transfer without dropping the caller.' },
                    { id: 'iris', x: 0.85, y: 0.0, z: 0.36, c5: 0.86, r5: 11, tag: 'IRIS CRM Auto', title: 'IRIS CRM Provisioner', html: 'Auto lead parsing, User 35 assignment & notes.' },
                    { id: 'iso', x: 0.78, y: 0.58, z: 0.58, c5: 0.98, r5: 12, tag: 'ISO Amp Rates', title: 'Statement Rate Analyzer', html: 'Instant fee savings breakdown vs legacy ISO quotes.' }
                ],
                edges: [
                    { from: 'call', to: 'retell', c5: 0.85, width: 2.8, speed: 1.5 },
                    { from: 'retell', to: 'sip', c5: 0.92, width: 2.6, speed: 1.4 },
                    { from: 'retell', to: 'iris', c5: 0.88, width: 2.4, speed: 1.3 },
                    { from: 'retell', to: 'iso', c5: 0.98, width: 2.8, speed: 1.5 }
                ]
            }),
            insight: 'Six published microservices replace a <strong>4-hour sales callback lag</strong> with <strong>&lt;850ms conversational qualification</strong>, live 5-specialist SIP routing, and instant IRIS provisioning.'
        },
        'transact-iso-rates': {
            id: 'transact-bars-3d',
            mode: 'bars3d',
            palette: 'thermal',
            kicker: '5D ISO Amp Statement Rate Optimization (5-Hr Spreadsheets → Instant Proposal)',
            title: '3D Merchant Effective Card Fee Comparison Across Card Volume Tiers',
            axes: {
                xLabel: 'Merchant Volume ($25K → $500K / mo)', xShort: 'Monthly Vol',
                yLabel: 'Legacy Processor Fee vs ISO Amp Proposed', yShort: 'Fee Tier',
                zLabel: 'Basis-Point Fee Margin', zShort: 'Fee Cost %',
                t4Label: 'Manual Quote vs Instant ISO Amp Analysis',
                d5Label: 'Fee Cost Exposure', d5Short: 'Rate Burden'
            },
            d5MinLabel: 'Optimized ISO Rate', d5MaxLabel: 'Bloated Legacy Fees',
            camera: { yaw: 0.70, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => `Rate Analysis Turnaround: ${lerp(300, 0.8, t).toFixed(1)} min Proposal Prep`,
            buildBars: (t4) => {
                const tiers = ['$25K/mo', '$75K/mo', '$150K/mo', '$300K/mo', '$500K/mo'];
                const bars = [];
                tiers.forEach((tr, i) => {
                    const x = lerp(-0.8, 0.8, i / 4);
                    const leg = 0.92 - i * 0.04;
                    const opt = leg * (1 - 0.36 * t4);
                    bars.push({ x, y: -0.4, w: 0.22, d: 0.24, zTop: lerp(-0.55, 0.66, leg), c5: 0.9, tag: '', title: `${tr} Legacy Fee`, html: `Unoptimized statement markup` });
                    bars.push({ x, y: 0.4, w: 0.22, d: 0.24, zTop: lerp(-0.55, 0.66, opt), c5: 0.25, tag: t4 > 0.7 ? 'Saved' : '', title: `${tr} ISO Amp`, html: `Instant interchange-plus quote generated on call` });
                });
                return bars;
            },
            insight: 'Calculates credit card statement savings programmatically mid-conversation rather than making merchants wait 5 hours for manual analyst spreadsheets.'
        },

        // =====================================================================
        // 19. Universal AI Reel Generator — 1,331 Frames · <3 Min · 9:16 Karaoke
        // =====================================================================
        'reel-pipeline-surface': {
            id: 'reel-pipeline-3d',
            mode: 'surface',
            palette: 'plasma',
            kicker: '5D Audio-to-Video Production Compression (8–15 Hr Manual Edit → <3 Min Pipeline)',
            title: '3D Frame Budget (0 → 1,331 Frames) × Diffusion Steps (LCM-DreamShaper) × Render Speed',
            axes: {
                xLabel: 'Rendered Frames (250 → 1,331 Frames @ 25fps)', xShort: 'Frames (25fps)',
                yLabel: 'Visual Pipeline Fidelity (Storyboard → 35mm)', yShort: 'Diffusion Quality',
                zLabel: 'Turnaround Compression Gain (0% → 98%)', zShort: 'Speedup %',
                t4Label: 'Autonomous Stage (CFM → WhisperX → Qwen2.5 → LCM → HarfBuzz)',
                d5Label: '1080x1920 Vertical Readiness', d5Short: 'Render Gain'
            },
            d5MinLabel: '12 Hr Manual Edit', d5MaxLabel: '<3 Min Autonomous',
            camera: { yaw: 0.72, pitch: 0.44, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => t < 0.25 ? 'Stage 1: Resemble-Enhance CFM Audio' : (t < 0.55 ? 'Stage 2: WhisperX Phoneme Alignment' : (t < 0.8 ? 'Stage 3: Qwen2.5 + LCM Visuals' : 'Stage 4: HarfBuzz 1080x1920 Final (<3m)')),
            buildGrid: (t4) => buildSurfaceGrid(8, 6, (ux, uy) => {
                const val = clamp(lerp(0.18 - 0.06 * uy, 0.96 - 0.03 * uy + 0.02 * ux, t4), 0.12, 0.99);
                return {
                    z: lerp(-0.6, 0.68, val),
                    c5: val,
                    title: `${Math.round(250 + ux * 1081)} Frames rendered`,
                    html: `Pipeline Speedup: <b>${(val * 100).toFixed(1)}%</b><br>Target Spec: <b>1080×1920 @ 25 FPS (<3 min)</b>`
                };
            }),
            insight: 'Unites <strong>Resemble-Enhance CFM, WhisperX, Qwen2.5-7B, LCM-DreamShaper & HarfBuzz RTL</strong> to replace 8–15 hour video edits with a <strong>&lt;3 min turnkey pipeline</strong>.'
        },
        'reel-phoneme-sync': {
            id: 'reel-phoneme-5d',
            mode: 'scatter',
            palette: 'cyber',
            kicker: '5D Phoneme-to-Frame Alignment Trajectory (53.2s Runtime · 1,331 Frames · Urdu/EN)',
            title: '5D WhisperX + Wav2Vec2 Word Beat Alignment Across Audio SNR Restoration',
            axes: {
                xLabel: 'Reel Runtime Timeline (0s → 53.2s)', xShort: 'Runtime (s)',
                yLabel: 'Visual Scene Beat Transitions', yShort: 'Scene Cuts',
                zLabel: 'CFM Audio Clarity & Sync Confidence', zShort: 'Sync Score',
                t4Label: 'Playback Playhead Sweep (0s → 53.2s)',
                d5Label: 'Sub-Millisecond Alignment & HarfBuzz Pop', d5Short: 'Alignment'
            },
            d5MinLabel: 'Background Cut', d5MaxLabel: 'Karaoke Beat Anchor',
            camera: { yaw: 0.65, pitch: 0.42, zoom: 1.0 },
            defaultT4: 1.0,
            formatT4: (t) => `Timeline Cursor: ${(t * 53.2).toFixed(1)}s / 53.2s (Frame ${Math.round(t * 1331)})`,
            buildPoints: (t4) => {
                const scenes = ['Cold Hook', 'Problem Frame', 'CFM Reveal', 'Urdu RTL Cut', 'CLIMAX Split (20s)', 'Evidence Card', 'CTA Closer'];
                return scenes.map((sc, i) => {
                    const u = i / 6;
                    const active = Math.abs(u - t4) < 0.22;
                    return {
                        x: lerp(-0.88, 0.88, u),
                        y: Math.sin(u * Math.PI * 2) * 0.65,
                        z: lerp(-0.35, 0.66, 0.65 + (active ? 0.30 : 0.05) + 0.05 * Math.cos(i)),
                        c5: active ? 0.98 : (0.55 + u * 0.35),
                        r5: active ? 13 : 8,
                        highlight: active,
                        tag: sc,
                        title: `${sc} @ ${(u * 53.2).toFixed(1)}s`,
                        html: `Frame #${Math.round(u * 1331)} · WhisperX Sub-ms Aligned · HarfBuzz Karaoked`
                    };
                });
            },
            buildTrails: (t4) => {
                const pts = [];
                for (let k = 0; k <= 18; k++) {
                    const u = k / 18;
                    if (u <= t4 + 0.05) pts.push({ x: lerp(-0.88, 0.88, u), y: Math.sin(u * Math.PI * 2) * 0.65, z: lerp(-0.35, 0.66, 0.72) });
                }
                return pts.length > 1 ? [{ pts, color: 'rgba(56,189,248,0.85)', width: 2.6 }] : [];
            },
            insight: 'Maps every spoken English & Urdu phoneme directly onto beat-synchronized camera cuts and crisp <strong>HarfBuzz RTL/LTR karaoke overlays</strong>.'
        }
    };

    Object.assign(global.Research3DLab.SPECS, SPECS);
    if (document.readyState !== 'loading') {
        global.Research3DLab.autoMountAll();
    }
})(window);
