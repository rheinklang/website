'use client';

import { FC, useEffect, useId, useMemo, useRef, useSyncExternalStore } from 'react';

const noopSubscribe = () => () => {};
const CLIENT_PAGE_SEED = typeof window !== 'undefined' ? Math.floor(Math.random() * 900000) + 100000 : 0;

function mulberry32(a: number): () => number {
	return function () {
		let t = (a += 0x6d2b79f5);
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function sdBox(px: number, py: number, cx: number, cy: number, hx: number, hy: number): number {
	const dx = Math.abs(px - cx) - hx;
	const dy = Math.abs(py - cy) - hy;
	return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0);
}

function sdSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
	const pax = px - ax;
	const pay = py - ay;
	const bax = bx - ax;
	const bay = by - ay;
	const denom = bax * bax + bay * bay + 1e-8;
	const h = Math.max(0, Math.min(1, (pax * bax + pay * bay) / denom));
	return Math.hypot(pax - bax * h, pay - bay * h);
}

function evalRheinklangRSdf(u: number, v: number, slant: number): number {
	const ny = v * 0.5 + 0.5;
	const nx = u * 0.5 + 0.5 - (0.5 - ny) * slant;

	const dStem = sdBox(nx, ny, 0.24, 0.5, 0.12, 0.44);

	const dOuterBowl = Math.min(sdBox(nx, ny, 0.335, 0.32, 0.215, 0.26), Math.hypot(nx - 0.55, ny - 0.32) - 0.26);
	const dInnerBowl = Math.min(sdBox(nx, ny, 0.45, 0.32, 0.09, 0.11), Math.hypot(nx - 0.54, ny - 0.32) - 0.11);
	const dBowl = Math.max(dOuterBowl, -dInnerBowl);

	const dLegRaw = sdSegment(nx, ny, 0.53, 0.54, 0.76, 0.96) - 0.118;
	const dLeg = Math.max(dLegRaw, ny - 0.94);

	return Math.min(dStem, dBowl, dLeg);
}

type Pt2 = [number, number];

function simplifyPolyline(pts: Pt2[], eps: number): Pt2[] {
	if (pts.length <= 3) return pts;
	const epsSq = eps * eps;

	const perpDistSq = (p: Pt2, a: Pt2, b: Pt2): number => {
		const dx = b[0] - a[0];
		const dy = b[1] - a[1];
		const lenSq = dx * dx + dy * dy;
		if (lenSq < 1e-8) {
			const ex = p[0] - a[0];
			const ey = p[1] - a[1];
			return ex * ex + ey * ey;
		}
		const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq));
		const px = a[0] + t * dx - p[0];
		const py = a[1] + t * dy - p[1];
		return px * px + py * py;
	};

	const keep = new Uint8Array(pts.length);
	keep[0] = 1;
	keep[pts.length - 1] = 1;
	const stack: [number, number][] = [[0, pts.length - 1]];

	while (stack.length > 0) {
		const [start, end] = stack.pop()!;
		let maxDist = 0;
		let idx = start;
		for (let i = start + 1; i < end; i++) {
			const d = perpDistSq(pts[i], pts[start], pts[end]);
			if (d > maxDist) {
				maxDist = d;
				idx = i;
			}
		}
		if (maxDist > epsSq && idx !== start) {
			keep[idx] = 1;
			stack.push([start, idx], [idx, end]);
		}
	}

	const out: Pt2[] = [];
	for (let i = 0; i < pts.length; i++) {
		if (keep[i]) out.push(pts[i]);
	}
	return out;
}

function marchingSquaresPath(
	field: Float32Array,
	cols: number,
	rows: number,
	level: number,
	bx: number,
	by: number,
	bw: number,
	bh: number,
	simplifyEps = 1.25
): string {
	const dx = bw / (cols - 1);
	const dy = bh / (rows - 1);
	const interp = (v1: number, v2: number): number => {
		const d = v2 - v1;
		if (Math.abs(d) < 1e-6) return 0.5;
		return Math.max(0, Math.min(1, (level - v1) / d));
	};

	type Pt = [number, number];
	const segments: [Pt, Pt][] = [];
	const adj = new Map<string, number[]>();

	const ptKey = (p: Pt): string => `${Math.round(p[0] * 10)},${Math.round(p[1] * 10)}`;
	const addSeg = (a: Pt, b: Pt): void => {
		const ka = ptKey(a);
		const kb = ptKey(b);
		if (ka === kb) return;
		const idx = segments.length;
		segments.push([a, b]);
		const la = adj.get(ka);
		if (la) la.push(idx);
		else adj.set(ka, [idx]);
		const lb = adj.get(kb);
		if (lb) lb.push(idx);
		else adj.set(kb, [idx]);
	};

	for (let j = 0; j < rows - 1; j++) {
		for (let i = 0; i < cols - 1; i++) {
			const tl = field[j * cols + i];
			const tr = field[j * cols + i + 1];
			const br = field[(j + 1) * cols + i + 1];
			const bl = field[(j + 1) * cols + i];

			const idx = (tl >= level ? 8 : 0) | (tr >= level ? 4 : 0) | (br >= level ? 2 : 0) | (bl >= level ? 1 : 0);

			if (idx === 0 || idx === 15) continue;

			const x0 = bx + i * dx;
			const y0 = by + j * dy;
			const top: Pt = [x0 + interp(tl, tr) * dx, y0];
			const right: Pt = [x0 + dx, y0 + interp(tr, br) * dy];
			const bottom: Pt = [x0 + interp(bl, br) * dx, y0 + dy];
			const left: Pt = [x0, y0 + interp(tl, bl) * dy];

			switch (idx) {
				case 1:
				case 14:
					addSeg(left, bottom);
					break;
				case 2:
				case 13:
					addSeg(bottom, right);
					break;
				case 3:
				case 12:
					addSeg(left, right);
					break;
				case 4:
				case 11:
					addSeg(top, right);
					break;
				case 5: {
					const avg = (tl + tr + br + bl) * 0.25;
					if (avg >= level) {
						addSeg(top, left);
						addSeg(bottom, right);
					} else {
						addSeg(top, right);
						addSeg(left, bottom);
					}
					break;
				}
				case 6:
				case 9:
					addSeg(top, bottom);
					break;
				case 7:
				case 8:
					addSeg(top, left);
					break;
				case 10: {
					const avg = (tl + tr + br + bl) * 0.25;
					if (avg >= level) {
						addSeg(top, right);
						addSeg(left, bottom);
					} else {
						addSeg(top, left);
						addSeg(bottom, right);
					}
					break;
				}
			}
		}
	}

	if (segments.length === 0) return '';

	const used = new Uint8Array(segments.length);
	const paths: string[] = [];

	const nextUnused = (key: string): { segIdx: number; nextPt: Pt } | null => {
		const list = adj.get(key);
		if (!list) return null;
		for (let k = 0; k < list.length; k++) {
			const si = list[k];
			if (used[si]) continue;
			const [a, b] = segments[si];
			used[si] = 1;
			return { segIdx: si, nextPt: ptKey(a) === key ? b : a };
		}
		return null;
	};

	for (let s = 0; s < segments.length; s++) {
		if (used[s]) continue;
		used[s] = 1;
		const [pStart, pEnd] = segments[s];

		const fwd: Pt[] = [pStart, pEnd];
		let curKey = ptKey(pEnd);
		const startKey = ptKey(pStart);
		let closed = false;
		while (true) {
			const step = nextUnused(curKey);
			if (!step) break;
			const nk = ptKey(step.nextPt);
			if (nk === startKey) {
				closed = true;
				break;
			}
			fwd.push(step.nextPt);
			curKey = nk;
		}

		let chain = fwd;
		if (!closed) {
			const bwd: Pt[] = [];
			let bKey = startKey;
			while (true) {
				const step = nextUnused(bKey);
				if (!step) break;
				bwd.push(step.nextPt);
				bKey = ptKey(step.nextPt);
			}
			if (bwd.length > 0) {
				bwd.reverse();
				chain = [...bwd, ...fwd];
			}
		}

		const reduced = simplifyEps > 0 ? simplifyPolyline(chain, simplifyEps) : chain;
		if (reduced.length < 2) continue;

		let d = `M${reduced[0][0].toFixed(1)},${reduced[0][1].toFixed(1)}`;
		for (let i = 1; i < reduced.length; i++) {
			d += `L${reduced[i][0].toFixed(1)},${reduced[i][1].toFixed(1)}`;
		}
		if (closed) d += 'Z';
		paths.push(d);
	}

	return paths.join('');
}

interface DualStratum {
	yTop: number;
	yBot: number;
	vMid: number;
	baseShiftPx: number;
	ampPx: number;
	isGlitchBand: boolean;
	isAccent: boolean;
	isDropout: boolean;
	phaseOffset: number;
}

const VIEW_SIZE = 440;
const SPAN = 340;
const RX0 = (VIEW_SIZE - SPAN) / 2;
const RY0 = (VIEW_SIZE - SPAN) / 2;

function buildDualTraceGeometry(seed: number) {
	const rng = mulberry32(seed * 89 + 17);
	const slant = 0.13 + rng() * 0.06;
	const glitchAmt = 0.38 + rng() * 0.34;
	const abstractAmt = 0.22 + rng() * 0.32;
	const sliceCount = 8 + Math.floor(rng() * 6);
	const gridRes = 64;

	const warpFreq = 2.4 + rng() * 2.4;
	const warpPhase = rng() * Math.PI * 2;
	const fieldSmooth = new Float32Array(gridRes * gridRes);

	for (let j = 0; j < gridRes; j++) {
		const v = (j / (gridRes - 1)) * 2 - 1;
		const waveWarp = Math.sin(v * warpFreq * Math.PI + warpPhase) * 0.045 * abstractAmt;
		for (let i = 0; i < gridRes; i++) {
			const u = (i / (gridRes - 1)) * 2 - 1;
			fieldSmooth[j * gridRes + i] = evalRheinklangRSdf(u - waveWarp, v, slant);
		}
	}

	const mainEdge = marchingSquaresPath(fieldSmooth, gridRes, gridRes, 0, RX0, RY0, SPAN, SPAN, 1.2);
	const innerEdge = marchingSquaresPath(fieldSmooth, gridRes, gridRes, -0.05, RX0, RY0, SPAN, SPAN, 1.4);
	const outerEcho = marchingSquaresPath(fieldSmooth, gridRes, gridRes, 0.052, RX0, RY0, SPAN, SPAN, 1.5);

	const weights: number[] = [];
	let wSum = 0;
	for (let i = 0; i < sliceCount; i++) {
		const isThinTear = rng() < 0.36;
		const wt = isThinTear ? 0.28 + rng() * 0.36 : 1.15 + rng() * 1.65;
		weights.push(wt);
		wSum += wt;
	}

	let curY = RY0 + SPAN * 0.05;
	const usableSpan = SPAN * 0.9;
	const strata: DualStratum[] = [];

	for (let i = 0; i < sliceCount; i++) {
		const h = (weights[i] / wSum) * usableSpan;
		const yTop = curY;
		const yBot = curY + h;
		curY = yBot;
		const vMid = ((yTop + yBot) * 0.5 - (RY0 + SPAN * 0.5)) / (SPAN * 0.5);

		const rTear = rng();
		const rDir = rng() > 0.5 ? 1 : -1;
		const rMag = rng();
		const rAcc = rng();
		const rDrop = rng();

		const isGlitchBand = rTear < 0.36;
		const rawShiftU = isGlitchBand ? rDir * (0.04 + rMag * 0.16) * glitchAmt : 0;
		const baseShiftPx = rawShiftU * SPAN * 0.5;
		const ampPx = isGlitchBand ? rDir * (5 + rMag * 9) : 0;
		const isDropout = h < (usableSpan / sliceCount) * 0.65 && rDrop < 0.12;
		const isAccent = isGlitchBand && rAcc < 0.48;
		const gap = isGlitchBand ? Math.min(h * 0.18, 2.6) : -0.35;

		strata.push({
			yTop: yTop + gap * 0.5,
			yBot: Math.max(yTop + 1, yBot - gap * 0.5),
			vMid,
			baseShiftPx,
			ampPx,
			isGlitchBand,
			isAccent,
			isDropout,
			phaseOffset: i * 1.15,
		});
	}

	const staticRects: { y: number; h: number }[] = [];
	const activeStrata: (DualStratum & { stripY: number; stripH: number })[] = [];

	strata.forEach((s, idx) => {
		if (s.isDropout) return;
		const stripY = idx === 0 ? 0 : s.yTop;
		const stripBot = idx === strata.length - 1 ? VIEW_SIZE : s.yBot;
		const stripH = Math.max(1, stripBot - stripY);
		if (s.isGlitchBand) {
			activeStrata.push({ ...s, stripY, stripH });
		} else {
			staticRects.push({ y: stripY, h: stripH });
		}
	});

	let faultMarks = '';
	for (const s of activeStrata) {
		if (!s.isAccent || Math.abs(s.baseShiftPx) < 4) continue;
		const railLen = Math.min(VIEW_SIZE * 0.2, Math.abs(s.baseShiftPx) * 1.45);
		const fromRight = s.baseShiftPx > 0;
		const fxA = fromRight ? RX0 + SPAN * 0.72 : RX0 + SPAN * 0.28 - railLen;
		const fxB = fxA + railLen;
		faultMarks += `M${fxA.toFixed(1)},${s.yTop.toFixed(1)}L${fxB.toFixed(1)},${s.yTop.toFixed(1)}`;
	}

	const ghostSignX = rng() > 0.35 ? 1 : -1;
	const ghostSignY = rng() > 0.35 ? 1 : -1;

	return {
		mainEdge,
		innerEdge,
		outerEcho,
		staticRects,
		activeStrata,
		faultMarks,
		baseGhostDx: ghostSignX * (10 + rng() * 8),
		baseGhostDy: ghostSignY * (3.5 + rng() * 4.5),
	};
}

export interface DualTraceArtworkProps {
	className?: string;
	variant?: 'dark' | 'light' | 'petrol';
	animate?: boolean;
	seed?: number;
	randomize?: boolean;
}

/**
 * Lightweight Animated 14 // RHEINKLANG R II — 02 // DUAL TRACE (2X GLITCH LINES).
 * Simplified vector contours + merged static clip group + IntersectionObserver pause + 30fps cap.
 */
export const DualTraceArtwork: FC<DualTraceArtworkProps> = ({
	className,
	variant = 'dark',
	animate = true,
	seed = 20271,
	randomize = true,
}) => {
	const uid = useId().replace(/:/g, '');
	const activeSeed = useSyncExternalStore(
		noopSubscribe,
		() => (randomize ? (CLIENT_PAGE_SEED ^ seed) >>> 0 : seed),
		() => seed
	);

	const geom = useMemo(() => buildDualTraceGeometry(activeSeed), [activeSeed]);

	const svgRef = useRef<SVGSVGElement | null>(null);
	const staticGhostRef = useRef<SVGUseElement | null>(null);
	const mainSliceRefs = useRef<(SVGUseElement | null)[]>([]);
	const ghostSliceRefs = useRef<(SVGUseElement | null)[]>([]);

	useEffect(() => {
		mainSliceRefs.current.length = geom.activeStrata.length;
		ghostSliceRefs.current.length = geom.activeStrata.length;
	}, [geom.activeStrata.length]);

	useEffect(() => {
		if (!animate || typeof window === 'undefined') return;
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
		if (reducedMotion.matches) return;

		let rafId = 0;
		let isVisible = true;
		let lastPaintTs = 0;
		let lastPhaseTs = 0;
		let phase = 0;
		const cyclesPerSec = 112 / 60 / 4;
		const minFrameMs = 1000 / 30;

		const tick = (ts: number) => {
			if (!isVisible || document.hidden) {
				rafId = 0;
				return;
			}

			if (!lastPhaseTs) lastPhaseTs = ts;
			if (ts - lastPaintTs >= minFrameMs) {
				const dt = Math.min(0.08, (ts - lastPhaseTs) / 1000);
				lastPhaseTs = ts;
				lastPaintTs = ts;
				phase = (phase + dt * cyclesPerSec) % 1;

				const phaseRad = phase * Math.PI * 2;
				const scanV = phase * 2 - 1;
				const gDx = geom.baseGhostDx * (1 + Math.sin(phaseRad) * 0.3);
				const gDy = geom.baseGhostDy * (1 + Math.cos(phaseRad) * 0.16);

				if (staticGhostRef.current) {
					staticGhostRef.current.setAttribute('transform', `translate(${gDx.toFixed(1)},${gDy.toFixed(1)})`);
				}

				for (let i = 0; i < geom.activeStrata.length; i++) {
					const mainEl = mainSliceRefs.current[i];
					const ghostEl = ghostSliceRefs.current[i];
					if (!mainEl && !ghostEl) continue;

					const s = geom.activeStrata[i];
					const scanDist = Math.min(Math.abs(s.vMid - scanV), 2 - Math.abs(s.vMid - scanV));
					const scanHit = Math.exp(-scanDist * scanDist * 28);
					const tx = s.baseShiftPx * (0.65 + 0.35 * Math.sin(phaseRad + s.phaseOffset)) + scanHit * s.ampPx;

					if (mainEl) {
						mainEl.setAttribute('transform', `translate(${tx.toFixed(1)},0)`);
					}
					if (ghostEl) {
						ghostEl.setAttribute('transform', `translate(${(tx + gDx).toFixed(1)},${gDy.toFixed(1)})`);
					}
				}
			}

			rafId = window.requestAnimationFrame(tick);
		};

		const start = () => {
			if (!rafId && isVisible && !document.hidden) {
				lastPhaseTs = 0;
				rafId = window.requestAnimationFrame(tick);
			}
		};

		const stop = () => {
			if (rafId) {
				window.cancelAnimationFrame(rafId);
				rafId = 0;
			}
		};

		const onVisibility = () => {
			if (document.hidden) stop();
			else start();
		};

		let observer: IntersectionObserver | null = null;
		if (svgRef.current && 'IntersectionObserver' in window) {
			observer = new IntersectionObserver(
				(entries) => {
					isVisible = Boolean(entries[0]?.isIntersecting);
					if (isVisible) start();
					else stop();
				},
				{ threshold: 0.01 }
			);
			observer.observe(svgRef.current);
		}

		document.addEventListener('visibilitychange', onVisibility);
		start();

		return () => {
			stop();
			document.removeEventListener('visibilitychange', onVisibility);
			observer?.disconnect();
		};
	}, [animate, geom]);

	const palette =
		variant === 'light'
			? {
					art: '#0B363B',
					accent: '#547276',
					mid: '#547276',
				}
			: variant === 'petrol'
				? {
						art: '#F4F4F4',
						accent: '#E5A1B1',
						mid: '#9DAFB1',
					}
				: {
						art: '#F4F4F4',
						accent: '#E5A1B1',
						mid: '#547276',
					};

	const wireMainId = `r2-dual-main-${uid}`;
	const wireGhostId = `r2-dual-ghost-${uid}`;
	const staticClipId = `r2-dual-static-${uid}`;

	return (
		<svg
			ref={svgRef}
			viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
			fill="none"
			className={className}
			style={{ contain: 'layout paint style' }}
			role="img"
			aria-label="Rheinklang"
		>
			<defs>
				<g id={wireGhostId}>
					{geom.outerEcho && (
						<path
							d={geom.outerEcho}
							fill="none"
							stroke={palette.accent}
							strokeWidth="1.1"
							strokeOpacity="0.42"
							strokeDasharray="5 5"
						/>
					)}
					{geom.mainEdge && (
						<path
							d={geom.mainEdge}
							fill="none"
							stroke={palette.accent}
							strokeWidth="2.3"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					)}
				</g>
				<g id={wireMainId}>
					{geom.innerEdge && (
						<path
							d={geom.innerEdge}
							fill="none"
							stroke={palette.art}
							strokeWidth="1.35"
							strokeOpacity="0.72"
							strokeDasharray="7 4"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					)}
					{geom.mainEdge && (
						<path
							d={geom.mainEdge}
							fill="none"
							stroke={palette.art}
							strokeWidth="2.4"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					)}
				</g>
				{geom.staticRects.length > 0 && (
					<clipPath id={staticClipId}>
						{geom.staticRects.map((r, idx) => (
							<rect key={idx} x="0" y={r.y.toFixed(1)} width={VIEW_SIZE} height={r.h.toFixed(1)} />
						))}
					</clipPath>
				)}
				{geom.activeStrata.map((s, idx) => (
					<clipPath key={idx} id={`r2-dual-clip-${uid}-${idx}`}>
						<rect x="0" y={s.stripY.toFixed(1)} width={VIEW_SIZE} height={s.stripH.toFixed(1)} />
					</clipPath>
				))}
			</defs>

			{/* Corner architectural brackets */}
			<path
				d="M32,54V32H54 M386,32H408V54 M32,386V408H54 M386,408H408V386"
				stroke={palette.mid}
				strokeOpacity="0.55"
				strokeWidth="1.5"
			/>

			{/* Merged static bands (single clipPath) + active animated glitch fault bands */}
			<g>
				{geom.staticRects.length > 0 && (
					<g clipPath={`url(#${staticClipId})`}>
						<use
							ref={staticGhostRef}
							href={`#${wireGhostId}`}
							transform={`translate(${geom.baseGhostDx.toFixed(1)},${geom.baseGhostDy.toFixed(1)})`}
						/>
						<use href={`#${wireMainId}`} />
					</g>
				)}
				{geom.activeStrata.map((s, idx) => (
					<g key={idx} clipPath={`url(#r2-dual-clip-${uid}-${idx})`}>
						<use
							ref={(el) => {
								ghostSliceRefs.current[idx] = el;
							}}
							href={`#${wireGhostId}`}
							transform={`translate(${(s.baseShiftPx + geom.baseGhostDx).toFixed(1)},${geom.baseGhostDy.toFixed(1)})`}
						/>
						<use
							ref={(el) => {
								mainSliceRefs.current[idx] = el;
							}}
							href={`#${wireMainId}`}
							transform={`translate(${s.baseShiftPx.toFixed(1)},0)`}
						/>
					</g>
				))}
			</g>

			{/* Horizontal fault tear marks */}
			{geom.faultMarks && (
				<path
					d={geom.faultMarks}
					fill="none"
					stroke={palette.accent}
					strokeWidth="1.7"
					strokeDasharray="10 4"
				/>
			)}
		</svg>
	);
};

DualTraceArtwork.displayName = 'DualTraceArtwork';
