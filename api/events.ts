import {
	client,
	EventsPreviewDocument,
	EventsPreviewQuery,
	AllEventSlugsQuery,
	AllEventSlugsDocument,
	EventByFilterQuery,
	EventByFilterDocument,
	EventOverviewQuery,
	EventOverviewDocument,
	EventType,
	EventsByCategoryOverviewDocument,
	EventsByCategoryOverviewQuery,
} from '../graphql';
import { getFestivalsOverview } from './festival';
import { parseCockpitDate } from '../utils/date';
import { nonNullish } from '../utils/filter';
import { getEventHref, StaticRoutes } from '../utils/routes';

export const getAllEventSlugs = async () => {
	const result = await client.query({
		query: AllEventSlugsDocument,
	});

	return result.data!.eventsCollection.filter(nonNullish).map((event) => event.slug);
};

export const getEventOverview = async () => {
	const result = await client.query({
		query: EventOverviewDocument,
	});

	return result.data!.eventOverviewCollection.filter(nonNullish);
};

export const getEventBySlug = async (slug: string) => {
	const result = await client.query({
		query: EventByFilterDocument,
		variables: {
			limit: 1,
			filter: { slug },
		},
	});

	return result.data!.eventsCollection.filter(nonNullish)[0];
};

const getEventTimestamp = (date: string) => {
	const timestamp = parseCockpitDate(date).getTime();
	return Number.isNaN(timestamp) ? 0 : timestamp;
};

const dedupeEventsBySlug = <T extends { slug: string }>(events: T[]): T[] => {
	const seen = new Set<string>();
	return events.filter((event) => {
		if (seen.has(event.slug)) {
			return false;
		}
		seen.add(event.slug);
		return true;
	});
};

const sortEventsByDate = <T extends { date: string; endDate?: string | null }>(events: T[]): T[] => {
	const now = Date.now();

	return [...events].sort((a, b) => {
		const endA = getEventTimestamp(a.endDate || a.date);
		const endB = getEventTimestamp(b.endDate || b.date);
		const isUpcomingA = endA >= now;
		const isUpcomingB = endB >= now;

		if (isUpcomingA !== isUpcomingB) {
			return isUpcomingA ? -1 : 1;
		}

		const startA = getEventTimestamp(a.date);
		const startB = getEventTimestamp(b.date);

		// Upcoming events: soonest first; past events: most recent first
		return isUpcomingA ? startA - startB : startB - startA;
	});
};

export interface UnifiedEventListItem {
	_id: string;
	slug: string;
	href: string;
	title: string;
	type: EventType | null;
	date: string;
	endDate: string | null;
	excerpt: string;
	ticketingUrl: string | null;
	isCanceled: boolean | null;
	imagePath: string;
	location?: {
		name?: string | null;
		country?: string | null;
	} | null;
}

export const getAllEvents = async (): Promise<UnifiedEventListItem[]> => {
	const [eventsResult, festivals] = await Promise.all([
		client.query({
			query: EventsByCategoryOverviewDocument,
			variables: {
				sort: { date: -1 },
			},
		}),
		getFestivalsOverview(),
	]);

	const festivalYears = festivals.map((festival) => festival.year);
	const festivalYearSet = new Set(festivalYears);

	const festivalItems: UnifiedEventListItem[] = festivals.map((festival) => ({
		_id: `festival-${festival.year}`,
		slug: `rheinklang-festival-${festival.year}`,
		href: `${StaticRoutes.FESTIVAL_YEAR}/${festival.year}`,
		title: festival.title,
		type: EventType.Festival,
		date: festival.date,
		endDate: festival.endDate ?? null,
		excerpt: festival.introduction,
		ticketingUrl: festival.ticketingUrl ?? null,
		isCanceled: festival.isCanceled ?? false,
		imagePath: festival.previewImage?.path || '',
		location: null,
	}));

	const eventItems: UnifiedEventListItem[] = dedupeEventsBySlug(
		eventsResult.data!.eventsCollection.filter(nonNullish)
	)
		.filter((event) => {
			if (event.type !== EventType.Festival) {
				return true;
			}
			const year = event.slug.match(/(\d{4})$/)?.[1] || event.date.slice(0, 4);
			return !festivalYearSet.has(year);
		})
		.map((event) => ({
			_id: event._id,
			slug: event.slug,
			href: getEventHref(event, festivalYears),
			title: event.title,
			type: event.type ?? null,
			date: event.date,
			endDate: event.endDate ?? null,
			excerpt: event.excerpt,
			ticketingUrl: event.ticketingUrl ?? null,
			isCanceled: event.isCanceled ?? false,
			imagePath: event.image?.path || '',
			location: event.location
				? {
						name: event.location.name,
						country: event.location.country,
					}
				: null,
		}));

	return sortEventsByDate([...festivalItems, ...eventItems]);
};

export const getLatestEvents = async (limit: number = 3): Promise<UnifiedEventListItem[]> => {
	const allEvents = await getAllEvents();
	const now = Date.now();
	const upcomingEvents = allEvents.filter((event) => getEventTimestamp(event.endDate || event.date) >= now);
	return (upcomingEvents.length > 0 ? upcomingEvents : allEvents).slice(0, limit);
};

export const getEventsByType = async (eventType: string) => {
	const result = await client.query({
		query: EventsByCategoryOverviewDocument,
		variables: {
			sort: { date: -1 },
			filter: { type: eventType },
		},
	});

	return sortEventsByDate(dedupeEventsBySlug(result.data!.eventsCollection.filter(nonNullish)));
};

export const getUpcomingEvents = async (limit: number = 5, filter?: Record<string, any>) => {
	const result = await client.query({
		query: EventsPreviewDocument,
		variables: {
			filter,
		},
	});

	const safeResult = result.data!.eventsCollection.filter(nonNullish);

	const computedResult = safeResult
		.filter((ev) => {
			const eventDate = ev.endDate ? parseCockpitDate(ev.endDate) : parseCockpitDate(ev.date);

			if (eventDate < new Date()) {
				return false;
			}

			return true;
		})
		.sort((a, b) => {
			const dateA = new Date(a.date);
			const dateB = new Date(b.date);

			return dateA < dateB ? 1 : -1;
		})
		.sort(
			(a, b) =>
				Math.abs(Date.now() - new Date(a.date).valueOf()) - Math.abs(Date.now() - new Date(b.date).valueOf())
		);

	return computedResult.slice(0, limit);
};
