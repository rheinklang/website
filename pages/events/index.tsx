import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { getAllEvents } from '../../api/events';
import { ContentConstraint } from '../../components/ContentConstraint';
import { ContentHeader } from '../../components/ContentHeader';
import { EventTeaser } from '../../components/EventTeaser';
import { Heading } from '../../components/Heading';
import { PageLayout } from '../../components/layouts/PageLayout';
import { ContentProvider, getContextualContentProviderFetcher } from '../../components/utils/ContentProvider';
import { ErrorBoundary } from '../../components/utils/ErrorBoundary';
import { useTranslation } from '../../hooks/useTranslation';
import { parseCockpitDate } from '../../utils/date';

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

	return (
		<ErrorBoundary route={router.asPath}>
			<ContentProvider {...contentProviderProps}>
				<PageLayout
					marketingBanner={contentProviderProps.marketingBanner}
					cta={contentProviderProps.headerConfiguration.cta}
					festivalRedirect={contentProviderProps.headerConfiguration.festivalRedirect}
				>
					<ContentHeader title={translate('navigation.events.title')} />

					{upcomingEvents.length > 0 ? (
						<ContentConstraint>
							<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 pb-8">
								{upcomingEvents.map((event) => (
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
						</ContentConstraint>
					) : (
						<ContentConstraint>
							<div className="text-center sm:text-left py-16">
								<Heading level="4" className="text-gray-600">
									{translate('events.category.noPendingEventsInCategoryTitle')}
								</Heading>
							</div>
						</ContentConstraint>
					)}

					{pastEvents.length > 0 && (
						<div className="bg-gray-100">
							<ContentConstraint useCustomYSpace className="py-16 lg:py-24 border-b border-gray-800">
								<Heading level="2" className="text-center mb-12">
									Vergangene Events
								</Heading>
								<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
									{pastEvents.map((event) => (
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
						</div>
					)}
				</PageLayout>
			</ContentProvider>
		</ErrorBoundary>
	);
};

EventsPage.displayName = 'EventsPage';

export default EventsPage;
