export enum StaticRoutes {
	HOME = '/',
	EVENTS = '/events',
	EVENT_DETAIL = '/events/detail',
	FESTIVAL = '/festival',
	FESTIVAL_YEAR = '/festival',
	BLOG = '/blog',
	BLOG_PAGE = '/blog/page',
	ARTICLE = '/blog/view',
	ABOUT_US = '/about-us',
	PORTRAIT = '/about-us/persons',
	MEMBER_PORTRAIT = '/about-us/portrait',
	PARTNERS = '/about-us/partners-and-sponsors',
	CONTACT = '/contact',
	DISCORD = '/contact/discord',
	EVENT_INQUIRY = '/contact/forms/event-booking',
	PRESS_INQUIRY = '/contact/forms/press-inquiry',
	SPONSOR_INQUIRY = '/contact/forms/sponsor',
	SUPPORT_INQUIRY = '/contact/forms/support',
	CONSULTING_INQUIRY = '/contact/forms/consulting',
	FESTIVAL_GUEST_APPEARANCE_INQUIRY = '/contact/forms/guest-appearance',
	FAQ = '/services/faq',
	LIVESTREAM = '/services/livestream',
	DATA_PROTECTION = '/services/legal/privacy',
}

export enum StaticExternalUrls {
	FACEBOOK = 'https://facebook.com/rhnklng',
	INSTAGRAM = 'https://instagram.com/rheinklang',
	SOUNDCLOUD = 'https://soundcloud.com/rhnklng',
	GITHUB = 'https://github.com/rheinklang',
	UPPTIME = 'https://status.rheinklang.events',
}

export function getEventCategoryHref(category?: string | null): string {
	if (!category) {
		return StaticRoutes.EVENTS;
	}

	return `${StaticRoutes.EVENTS}?category=${encodeURIComponent(category)}`;
}

export function getEventHref(
	event: { slug: string; type?: string | null; date?: string | null },
	festivalYears?: string[]
): string {
	if (event.type === 'festival') {
		const yearFromSlug = event.slug.match(/(\d{4})$/)?.[1];
		const yearFromDate = event.date?.slice(0, 4);
		const year = yearFromSlug || yearFromDate;

		if (year && (!festivalYears || festivalYears.includes(year))) {
			return `${StaticRoutes.FESTIVAL_YEAR}/${year}`;
		}
	}

	return `${StaticRoutes.EVENT_DETAIL}/${event.slug}`;
}
