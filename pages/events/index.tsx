import classNames from 'classnames';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useMemo } from 'react';
import { getAllEvents } from '../../api/events';
import { ContentConstraint } from '../../components/ContentConstraint';
import { ContentHeader } from '../../components/ContentHeader';
import { EventTeaser } from '../../components/EventTeaser';
import { Heading } from '../../components/Heading';
import { PageLayout } from '../../components/layouts/PageLayout';
import { ContentProvider, getContextualContentProviderFetcher } from '../../components/utils/ContentProvider';
import { ErrorBoundary } from '../../components/utils/ErrorBoundary';
import { EventType } from '../../graphql';
import { useTranslation } from '../../hooks/useTranslation';
import { parseCockpitDate } from '../../utils/date';
import { StaticRoutes } from '../../utils/routes';

const VALID_CATEGORIES = new Set<string>(Object.values(EventType));

export async function getStaticProps() {
	const getContentProviderProps = getContextualContentProviderFetcher('eventsOverview');
	const contentProviderProps = await getContentProviderProps();
	const events = await getAllEvents();
	const now = new Date();

	const upcomingEvents = events.filter((ev) => parseCockpitDate(ev.endDate || ev.date) >= now);
	const pastEvents = events.filter((ev) => parseCockpitDate(ev.endDate || ev.date) < now);

	return {
		props: {
			upcomingEvents,
			pastEvents,
			contentProviderProps,
		},
	};
}

const EventsPage: NextPage<Awaited<ReturnType<typeof getStaticProps>>['props']> = ({
	upcomingEvents,
	pastEvents,
	contentProviderProps,
}) => {
	const router = useRouter();
	const translate = useTranslation(contentProviderProps.translations);

	const rawCategory = Array.isArray(router.query.category) ? router.query.category[0] : router.query.category;
	const activeCategory: EventType | null =
		rawCategory && VALID_CATEGORIES.has(rawCategory) ? (rawCategory as EventType) : null;

	const setCategory = (category: EventType | null) => {
		const nextCategory = category === activeCategory ? null : category;
		router.replace(
			nextCategory ? { pathname: StaticRoutes.EVENTS, query: { category: nextCategory } } : StaticRoutes.EVENTS,
			undefined,
			{ shallow: true }
		);
	};

	const filteredUpcomingEvents = useMemo(
		() => (activeCategory ? upcomingEvents.filter((event) => event.type === activeCategory) : upcomingEvents),
		[activeCategory, upcomingEvents]
	);

	const filteredPastEvents = useMemo(
		() => (activeCategory ? pastEvents.filter((event) => event.type === activeCategory) : pastEvents),
		[activeCategory, pastEvents]
	);

	const categoryFilters: { label: string; value: EventType | null }[] = [
		{ label: 'Alle', value: null },
		{ label: translate('navigation.events.festivals'), value: EventType.Festival },
		{ label: translate('navigation.events.daydances'), value: EventType.Daydance },
		{ label: translate('navigation.events.cooperations'), value: EventType.Cooperation },
		{ label: translate('navigation.events.showcases'), value: EventType.Showcase },
	];

	return (
		<ErrorBoundary route={router.asPath}>
			<ContentProvider {...contentProviderProps}>
				<PageLayout
					marketingBanner={contentProviderProps.marketingBanner}
					cta={contentProviderProps.headerConfiguration.cta}
					festivalRedirect={contentProviderProps.headerConfiguration.festivalRedirect}
				>
					<ContentHeader title={translate('navigation.events.title')}>
						<div
							className="flex flex-wrap gap-1.5 md:flex-nowrap md:justify-end"
							role="group"
							aria-label="Event Filter"
						>
							{categoryFilters.map((cat) => {
								const isActive = activeCategory === cat.value;
								return (
									<button
										key={cat.value ?? 'all'}
										type="button"
										aria-pressed={isActive}
										onClick={() => setCategory(cat.value)}
										className={classNames(
											'px-3 py-1.5 border font-mono text-[10px] font-bold uppercase tracking-[0.1em] whitespace-nowrap transition-colors cursor-pointer',
											isActive
												? 'bg-obsidian text-paper border-obsidian'
												: 'bg-white text-obsidian border-hairline-light hover:border-obsidian'
										)}
									>
										{cat.label}
									</button>
								);
							})}
						</div>
					</ContentHeader>

					<section className="bg-paper py-12 md:py-16 border-b border-hairline-light">
						<ContentConstraint useCustomYSpace>
							{filteredUpcomingEvents.length > 0 ? (
								<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
									{filteredUpcomingEvents.map((event) => (
										<EventTeaser
											key={event._id}
											slug={event.slug}
											href={event.href}
											title={event.title}
											category={event.type || undefined}
											date={event.date}
											endDate={event.endDate}
											description={event.excerpt}
											image={event.imagePath}
											isCanceled={event.isCanceled}
											ticketingUrl={event.ticketingUrl}
										/>
									))}
								</div>
							) : (
								<div className="border border-hairline-light bg-white p-10 text-center sm:text-left">
									<Heading level="4" className="text-gray-500">
										{translate('events.category.noPendingEventsInCategoryTitle')}
									</Heading>
								</div>
							)}
						</ContentConstraint>
					</section>

					{filteredPastEvents.length > 0 && (
						<section className="bg-white py-12 md:py-16">
							<ContentConstraint useCustomYSpace>
								<div className="border-b border-obsidian pb-3 mb-8">
									<Heading level="2" visualLevel="4" className="text-obsidian">
										Vergangene Events
									</Heading>
								</div>
								<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
									{filteredPastEvents.map((event) => (
										<EventTeaser
											key={event._id}
											slug={event.slug}
											href={event.href}
											title={event.title}
											category={event.type || undefined}
											date={event.date}
											endDate={event.endDate}
											description={event.excerpt}
											image={event.imagePath}
											isCanceled={event.isCanceled}
										/>
									))}
								</div>
							</ContentConstraint>
						</section>
					)}
				</PageLayout>
			</ContentProvider>
		</ErrorBoundary>
	);
};

EventsPage.displayName = 'EventsPage';

export default EventsPage;
