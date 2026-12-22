'use client';

import { FC, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';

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

type PolyPt = [number, number];

const VIEW_SIZE = 440;

function clipConvexToYBand(poly: PolyPt[], yMin: number, yMax: number): PolyPt[] {
	const clipHalf = (pts: PolyPt[], isMin: boolean, bound: number): PolyPt[] => {
		if (pts.length === 0) return [];
		const out: PolyPt[] = [];
		const inside = (p: PolyPt): boolean => (isMin ? p[1] >= bound : p[1] <= bound);
		for (let i = 0; i < pts.length; i++) {
			const curr = pts[i];
			const prev = pts[(i + pts.length - 1) % pts.length];
			const cIn = inside(curr);
			const pIn = inside(prev);
			if (cIn !== pIn) {
				const dy = curr[1] - prev[1];
				const t = Math.abs(dy) > 1e-6 ? (bound - prev[1]) / dy : 0;
				out.push([prev[0] + (curr[0] - prev[0]) * t, bound]);
			}
			if (cIn) out.push(curr);
		}
		return out;
	};
	return clipHalf(clipHalf(poly, true, yMin), false, yMax);
}

function polyToSvgPath(poly: PolyPt[], dx = 0, dy = 0): string {
	if (poly.length < 3) return '';
	let d = `M${(poly[0][0] + dx).toFixed(1)},${(poly[0][1] + dy).toFixed(1)}`;
	for (let i = 1; i < poly.length; i++) {
		d += `L${(poly[i][0] + dx).toFixed(1)},${(poly[i][1] + dy).toFixed(1)}`;
	}
	return d + 'Z';
}

interface RheinklangRGeom {
	bowlOuter: PolyPt[];
	bowlHole: PolyPt[];
	lowerStem: PolyPt[];
	leg: PolyPt[];
}

function buildRheinklangRGeom(rx0: number, ry0: number, span: number, slant: number): RheinklangRGeom {
	const pt = (nx: number, ny: number): PolyPt => {
		const sx = nx + (0.5 - ny) * slant;
		return [rx0 + sx * span, ry0 + ny * span];
	};

	const arcSteps = 26;
	const bowlOuter: PolyPt[] = [pt(0.12, 0.06), pt(0.55, 0.06)];
	for (let i = 1; i < arcSteps; i++) {
		const a = -Math.PI / 2 + (i / arcSteps) * Math.PI;
		bowlOuter.push(pt(0.55 + Math.cos(a) * 0.26, 0.32 + Math.sin(a) * 0.26));
	}
	bowlOuter.push(pt(0.55, 0.58), pt(0.12, 0.58));

	const holeSteps = 20;
	const bowlHole: PolyPt[] = [pt(0.36, 0.21), pt(0.54, 0.21)];
	for (let i = 1; i < holeSteps; i++) {
		const a = -Math.PI / 2 + (i / holeSteps) * Math.PI;
		bowlHole.push(pt(0.54 + Math.cos(a) * 0.11, 0.32 + Math.sin(a) * 0.11));
	}
	bowlHole.push(pt(0.54, 0.43), pt(0.36, 0.43));

	const lowerStem: PolyPt[] = [pt(0.12, 0.576), pt(0.36, 0.576), pt(0.36, 0.94), pt(0.12, 0.94)];
	const leg: PolyPt[] = [pt(0.42, 0.576), pt(0.65, 0.576), pt(0.88, 0.94), pt(0.63, 0.94)];

	return { bowlOuter, bowlHole, lowerStem, leg };
}

function buildSlicedRPaths(
	geom: RheinklangRGeom,
	yTop: number,
	yBot: number,
	dx: number,
	dy: number
): { bowlEvenOdd: string; solidParts: string } {
	const bOut = clipConvexToYBand(geom.bowlOuter, yTop, yBot);
	const bHole = clipConvexToYBand(geom.bowlHole, yTop, yBot);
	const stem = clipConvexToYBand(geom.lowerStem, yTop, yBot);
	const leg = clipConvexToYBand(geom.leg, yTop, yBot);

	const bowlEvenOdd =
		bOut.length >= 3 ? polyToSvgPath(bOut, dx, dy) + (bHole.length >= 3 ? polyToSvgPath(bHole, dx, dy) : '') : '';
	const solidParts = polyToSvgPath(stem, dx, dy) + polyToSvgPath(leg, dx, dy);
	return { bowlEvenOdd, solidParts };
}

interface PrismLayerMeta {
	k: number;
	jitterX: number;
	isAccent: boolean;
	strokeWidth: number;
	strokeOpacity: number;
	fillOpacity: number;
}

function buildPrismCascadeGeometry(seed: number) {
	const rng = mulberry32(seed * 89 + 17);
	const slant = 0.13 + rng() * 0.06;
	const glitchAmt = 0.32 + rng() * 0.32;
	const abstractAmt = 0.34 + rng() * 0.34;
	const echoCount = 6 + Math.floor(rng() * 5);
	const span = 276;
	const rx0 = (VIEW_SIZE - span) / 2;
	const ry0 = (VIEW_SIZE - span) / 2;

	const quadrantAngles = [0.6, 2.54, -0.6, -2.54];
	const baseAngle = quadrantAngles[Math.floor(rng() * quadrantAngles.length)] + (rng() - 0.5) * 0.28;
	const baseSpread = span * (0.14 + abstractAmt * 0.26);
	const stepX = (Math.cos(baseAngle) * baseSpread) / echoCount;
	const stepY = (Math.sin(baseAngle) * baseSpread) / echoCount;

	const originShiftX = -stepX * echoCount * 0.44;
	const originShiftY = -stepY * echoCount * 0.44;

	const cascadeGeom = buildRheinklangRGeom(rx0 + originShiftX, ry0 + originShiftY, span, slant);
	const plateBowlEvenOdd = polyToSvgPath(cascadeGeom.bowlOuter) + polyToSvgPath(cascadeGeom.bowlHole);
	const plateSolidParts = polyToSvgPath(cascadeGeom.lowerStem) + polyToSvgPath(cascadeGeom.leg);

	const railAnchors: PolyPt[] = [
		cascadeGeom.bowlOuter[0],
		cascadeGeom.lowerStem[3],
		cascadeGeom.leg[2],
		cascadeGeom.bowlOuter[Math.floor(cascadeGeom.bowlOuter.length * 0.5)],
	];

	const layers: PrismLayerMeta[] = [];
	for (let k = echoCount; k >= 1; k--) {
		const t = k / echoCount;
		const jitterX = k % 2 === 1 ? (rng() - 0.5) * 14 * glitchAmt : 0;
		const isAccent = k === 1 || k === echoCount;
		layers.push({
			k,
			jitterX,
			isAccent,
			strokeWidth: isAccent ? 1.95 : Math.max(0.95, +(2.0 * (1.05 - t * 0.45)).toFixed(2)),
			strokeOpacity: +(0.94 - t * 0.44).toFixed(2),
			fillOpacity: +(0.9 - t * 0.22).toFixed(2),
		});
	}

	const frontRng = mulberry32(seed * 89 + 41);
	const sliceCount = 11 + Math.floor(frontRng() * 3);
	const accentIdxTop = 1 + Math.floor(frontRng() * 3);
	const accentIdxBot = Math.min(sliceCount - 2, 6 + Math.floor(frontRng() * 4));
	const accentDirTop = frontRng() > 0.5 ? 1 : -1;

	const weights: number[] = [];
	let wSum = 0;
	for (let i = 0; i < sliceCount; i++) {
		const isThinTear = i === accentIdxTop || i === accentIdxBot || frontRng() < 0.3;
		const wt = isThinTear ? 0.32 + frontRng() * 0.24 : 1.25 + frontRng() * 1.4;
		weights.push(wt);
		wSum += wt;
	}

	let curY = ry0 + originShiftY + span * 0.05;
	const usableSpan = span * 0.9;
	let frontArtBowl = '';
	let frontArtSolid = '';
	let frontAccBowl = '';
	let frontAccSolid = '';

	for (let i = 0; i < sliceCount; i++) {
		const h = (weights[i] / wSum) * usableSpan;
		const yTop = curY;
		const yBot = curY + h;
		curY = yBot;

		const rTear = frontRng();
		const rDir = i === accentIdxTop ? accentDirTop : i === accentIdxBot ? -accentDirTop : frontRng() > 0.5 ? 1 : -1;
		const rMag = frontRng();
		const isAccent = i === accentIdxTop || i === accentIdxBot;
		const isGlitchBand = isAccent || rTear < 0.24;
		const shiftPx = isGlitchBand ? rDir * (0.06 + rMag * 0.14) * glitchAmt * span * 0.5 : 0;
		const gap = isGlitchBand ? Math.min(h * 0.18, 2.2) : -0.35;

		const m = buildSlicedRPaths(cascadeGeom, yTop + gap * 0.5, Math.max(yTop + 1, yBot - gap * 0.5), shiftPx, 0);
		if (isAccent) {
			frontAccBowl += m.bowlEvenOdd;
			frontAccSolid += m.solidParts;
		} else {
			frontArtBowl += m.bowlEvenOdd;
			frontArtSolid += m.solidParts;
		}
	}

	return {
		echoCount,
		baseAngle,
		baseSpread,
		stepX,
		stepY,
		plateBowlEvenOdd,
		plateSolidParts,
		railAnchors,
		layers,
		frontArtBowl,
		frontArtSolid,
		frontAccBowl,
		frontAccSolid,
	};
}

export interface PrismCascadeArtworkProps {
	className?: string;
	variant?: 'dark' | 'light' | 'petrol';
	animate?: boolean;
	seed?: number;
	randomize?: boolean;
}

/**
 * Lightweight Animated 14 // RHEINKLANG R II — 05 // PRISM CASCADE (3D STACKED OFFSET R).
 * Convex-decomposed bold Swiss italic R echo plates + extrusion rails + IntersectionObserver pause + 30fps cap.
 */
export const PrismCascadeArtwork: FC<PrismCascadeArtworkProps> = ({
	className,
	variant = 'petrol',
	animate = true,
	seed = 20272,
	randomize = true,
}) => {
	const activeSeed = useSyncExternalStore(
		noopSubscribe,
		() => (randomize ? (CLIENT_PAGE_SEED ^ seed) >>> 0 : seed),
		() => seed
	);

	const geom = useMemo(() => buildPrismCascadeGeometry(activeSeed), [activeSeed]);
	const svgRef = useRef<SVGSVGElement | null>(null);
	const layerRefs = useRef<(SVGGElement | null)[]>([]);
	const railRefs = useRef<(SVGLineElement | null)[]>([]);

	useEffect(() => {
		layerRefs.current.length = geom.layers.length;
		railRefs.current.length = geom.railAnchors.length;
	}, [geom.layers.length, geom.railAnchors.length]);

	useEffect(() => {
		if (!animate || typeof window === 'undefined') return;
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
		if (reducedMotion.matches) return;

		let rafId = 0;
		let isVisible = true;
		let lastPaintTs = 0;
		let lastPhaseTs = 0;
		let phase = 0;
		const cyclesPerSec = 108 / 60 / 6;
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
				const spread = geom.baseSpread * (1 + Math.sin(phaseRad) * 0.24);
				const angle = geom.baseAngle + Math.cos(phaseRad) * 0.14;
				const stepX = (Math.cos(angle) * spread) / geom.echoCount;
				const stepY = (Math.sin(angle) * spread) / geom.echoCount;

				for (let idx = 0; idx < geom.layers.length; idx++) {
					const el = layerRefs.current[idx];
					if (!el) continue;
					const layer = geom.layers[idx];
					const dx = stepX * layer.k + layer.jitterX * (0.7 + 0.3 * Math.sin(phaseRad + layer.k * 0.7));
					const dy = stepY * layer.k;
					el.setAttribute('transform', `translate(${dx.toFixed(1)},${dy.toFixed(1)})`);
				}

				for (let r = 0; r < geom.railAnchors.length; r++) {
					const line = railRefs.current[r];
					if (!line) continue;
					const [ax, ay] = geom.railAnchors[r];
					line.setAttribute('x1', (ax + stepX * geom.echoCount).toFixed(1));
					line.setAttribute('y1', (ay + stepY * geom.echoCount).toFixed(1));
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
					bg: '#F4F4F4',
					art: '#0B363B',
					accent: '#547276',
					mid: '#547276',
				}
			: variant === 'petrol'
				? {
						bg: '#092B2F',
						art: '#F4F4F4',
						accent: '#E5A1B1',
						mid: '#9DAFB1',
					}
				: {
						bg: '#080808',
						art: '#F4F4F4',
						accent: '#E5A1B1',
						mid: '#547276',
					};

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
			{/* Corner architectural brackets */}
			<path
				d="M32,54V32H54 M386,32H408V54 M32,386V408H54 M386,408H408V386"
				stroke={palette.mid}
				strokeOpacity="0.55"
				strokeWidth="1.5"
			/>

			{/* Diagonal 3D extrusion rails */}
			<g>
				{geom.railAnchors.map(([ax, ay], idx) => (
					<line
						key={idx}
						ref={(el) => {
							railRefs.current[idx] = el;
						}}
						x1={(ax + geom.stepX * geom.echoCount).toFixed(1)}
						y1={(ay + geom.stepY * geom.echoCount).toFixed(1)}
						x2={ax.toFixed(1)}
						y2={ay.toFixed(1)}
						stroke={palette.mid}
						strokeWidth="1.2"
						strokeDasharray="5 4"
						strokeOpacity="0.62"
					/>
				))}
			</g>

			{/* Back-to-front receding 3D stacked R echo plates */}
			<g>
				{geom.layers.map((layer, idx) => {
					const dx = geom.stepX * layer.k + layer.jitterX;
					const dy = geom.stepY * layer.k;
					const strokeCol = layer.isAccent ? palette.accent : palette.art;
					return (
						<g
							key={layer.k}
							ref={(el) => {
								layerRefs.current[idx] = el;
							}}
							opacity={layer.strokeOpacity}
							transform={`translate(${dx.toFixed(1)},${dy.toFixed(1)})`}
						>
							<path
								d={geom.plateBowlEvenOdd}
								fill={palette.bg}
								fillRule="evenodd"
								fillOpacity={layer.fillOpacity}
								stroke={strokeCol}
								strokeWidth={layer.strokeWidth}
								strokeLinejoin="miter"
							/>
							<path
								d={geom.plateSolidParts}
								fill={palette.bg}
								fillOpacity={layer.fillOpacity}
								stroke={strokeCol}
								strokeWidth={layer.strokeWidth}
								strokeLinejoin="miter"
							/>
						</g>
					);
				})}
			</g>

			{/* Front solid fractured hero R */}
			<g>
				{geom.frontArtBowl && <path d={geom.frontArtBowl} fill={palette.art} fillRule="evenodd" />}
				{geom.frontArtSolid && <path d={geom.frontArtSolid} fill={palette.art} />}
				{geom.frontAccBowl && <path d={geom.frontAccBowl} fill={palette.accent} fillRule="evenodd" />}
				{geom.frontAccSolid && <path d={geom.frontAccSolid} fill={palette.accent} />}
			</g>
		</svg>
	);
};

PrismCascadeArtwork.displayName = 'PrismCascadeArtwork';
