export interface EventAccentSpec {
	/** 2026/2027 locked CI bar color */
	accent: string;
	/** Accessible text color (≥4.5:1 WCAG contrast) on dark #0F0F0F panel backgrounds */
	textOnDark: string;
	/** Locked CI surface color */
	bg: string;
	/** Subtle polarity hint */
	polarity: 'day' | 'night';
	/** Short system label */
	code: string;
}

/**
 * Resolves the locked 2026/2027 partner & flagship CI accent rail for an event
 * based on title/slug/category while falling back cleanly to Corporate Petrol.
 */
export function getEventAccentSpec(
	title?: string | null,
	slug?: string | null,
	category?: string | null
): EventAccentSpec {
	const haystack = `${title || ''} ${slug || ''}`.toLowerCase();

	if (haystack.includes('rhema')) {
		return { accent: '#63BB3F', textOnDark: '#63BB3F', bg: '#0C0C0C', polarity: 'night', code: 'RHEMA' };
	}

	if (haystack.includes('widnau') && !haystack.includes('festival')) {
		return { accent: '#0A4B8D', textOnDark: '#6BA8E8', bg: '#FAF5E8', polarity: 'day', code: 'FCW' };
	}

	if (haystack.includes('büchel') || haystack.includes('buechel') || haystack.includes('garage')) {
		return { accent: '#FB3F3F', textOnDark: '#FB3F3F', bg: '#0D1522', polarity: 'night', code: 'BÜCHEL' };
	}

	if (haystack.includes('weinberg') || haystack.includes('fondue')) {
		return { accent: '#E8C670', textOnDark: '#E8C670', bg: '#3B1218', polarity: 'night', code: 'WEINBERG' };
	}

	if (category === 'festival' || haystack.includes('festival')) {
		return { accent: '#E5A1B1', textOnDark: '#E5A1B1', bg: '#0B363B', polarity: 'night', code: 'FESTIVAL' };
	}

	if (category === 'daydance' || haystack.includes('daydance') || haystack.includes('sommer')) {
		return { accent: '#0B363B', textOnDark: '#9DAFB1', bg: '#EBF0F0', polarity: 'day', code: 'DAYDANCE' };
	}

	return { accent: '#547276', textOnDark: '#9DAFB1', bg: '#080808', polarity: 'night', code: 'EVENT' };
}
