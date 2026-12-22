import type { FC } from 'react';

export interface StaticMonogramFallbackProps {
	className?: string;
}

const R_OUTLINE_PATH =
	'M66,46 H134 C164,46 180,63 176,88 C173,108 159,122 138,127 L168,194 H129 L104,132 H90 L81,194 H44 Z M98,72 H125 C140,72 148,79 146,90 C144,101 135,107 121,107 H93 Z';

/**
 * Subtle neutral-gray dashed wireframe placeholder for event teasers without an image.
 * Zero generator math, zero animation loops.
 */
export const StaticMonogramFallback: FC<StaticMonogramFallbackProps> = ({ className }) => (
	<svg
		viewBox="0 0 360 240"
		preserveAspectRatio="xMidYMid slice"
		fill="none"
		className={className}
		role="img"
		aria-label="Kein Bild vorhanden"
	>
		{/* Ultra-subtle dashed placeholder crosslines */}
		<line x1="0" y1="0" x2="360" y2="240" stroke="#E2E2E2" strokeWidth="1" strokeDasharray="5 5" />
		<line x1="360" y1="0" x2="0" y2="240" stroke="#E2E2E2" strokeWidth="1" strokeDasharray="5 5" />

		{/* Optical dead-center subtle dashed R watermark with bg halo separating it from crosslines */}
		<g transform="translate(119.3, 54) scale(0.55)">
			<path d={R_OUTLINE_PATH} fill="#F4F4F4" stroke="#F4F4F4" strokeWidth="26" strokeLinejoin="round" />
			<path
				d={R_OUTLINE_PATH}
				fill="#ECECEC"
				fillRule="evenodd"
				stroke="#CCCCCC"
				strokeWidth="2"
				strokeDasharray="8 5"
				strokeLinejoin="round"
			/>
		</g>
	</svg>
);

StaticMonogramFallback.displayName = 'StaticMonogramFallback';
