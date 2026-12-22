import type { NextPage, GetStaticPaths, GetStaticPropsContext } from 'next';
import { useMemo } from 'react';
import { useRouter } from 'next/router';
import { PageLayout } from '../../../components/layouts/PageLayout';
import {
	ContentProvider,
	ContentProviderStaticSEOVariables,
	getContextualContentProviderFetcher,
} from '../../../components/utils/ContentProvider';
import { ErrorBoundary } from '../../../components/utils/ErrorBoundary';
import { getAllEventSlugs, getEventBySlug } from '../../../api/events';
import { Richtext } from '../../../components/Richtext';
import { ContentConstraint } from '../../../components/ContentConstraint';
import { formatDate, formatDateRange } from '../../../utils/date';
import { getEventAccentSpec } from '../../../utils/event-palette';
import { Heading } from '../../../components/Heading';
import { Link } from '../../../components/Link';
import { getEventCategoryHref, StaticRoutes } from '../../../utils/routes';
import { ArrowLeftIcon, ArrowRightIcon, MapPinIcon, TicketIcon } from '@heroicons/react/24/outline';
import { ButtonGroup } from '../../../components/ButtonGroup';
import { Button } from '../../../components/Button';
import { Breadcrumb } from '../../../components/Breadcrumb';
import { BreadcrumbItem } from '../../../components/BreadcrumbItem';
import { CrosshairFrame } from '../../../components/CrosshairFrame';
import { useTranslation } from '../../../hooks/useTranslation';
import { JsonLd } from '../../../components/utils/JsonLd';
import { Map } from '../../../components/maps/Map';

export const getStaticProps = async ({ params }: GetStaticPropsContext) => {
	const slug = params && params.slug ? `${params.slug}` : undefined;
	const event = await getEventBySlug(`${slug}`);

	const contentProviderProps = await getContextualContentProviderFetcher('event', {
		title: event.title,
		excerpt: event.excerpt,
		[ContentProviderStaticSEOVariables.OG_IMAGE]: event.image?.path,
	})();

	return {
		props: {
			slug,
			event,
			contentProviderProps,
		},
	};
};

export const getStaticPaths: GetStaticPaths = async () => {
	const slugs = await getAllEventSlugs();

	return {
		fallback: false,
		paths: slugs.map((slug) => ({
			params: { slug },
		})),
	};
};

const EventDetailPage: NextPage<Awaited<ReturnType<typeof getStaticProps>>['props']> = ({
	event,
	contentProviderProps,
}) => {
	const router = useRouter();
	const translate = useTranslation(contentProviderProps.translations);
	const accentSpec = getEventAccentSpec(event.title, event.slug, event.type);

	const date = useMemo(() => {
		if (event.date && event.endDate) {
			return formatDateRange(event.date, event.endDate);
		}

		if (event.date) {
			return `Am ${formatDate(event.date)}`;
		}

		return null;
	}, [event]);

	return (
		<ErrorBoundary route={router.asPath}>
			<ContentProvider {...contentProviderProps}>
				<PageLayout
					marketingBanner={contentProviderProps.marketingBanner}
					cta={contentProviderProps.headerConfiguration.cta}
					festivalRedirect={contentProviderProps.headerConfiguration.festivalRedirect}
				>
					<Breadcrumb>
						<BreadcrumbItem href={`${StaticRoutes.EVENTS}`}>Events</BreadcrumbItem>
						<BreadcrumbItem href={getEventCategoryHref(event.type)}>
							{translate(`event.type.${event.type}`)}
						</BreadcrumbItem>
						<BreadcrumbItem isCurrent href="#">
							{event.title}
						</BreadcrumbItem>
					</Breadcrumb>

					{/* Dark Event Hero Header */}
					<section className="bg-obsidian text-paper border-b border-hairline py-10 md:py-14">
						<ContentConstraint useCustomYSpace className="lg:max-w-5xl">
							<Link
								className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-slightly-rose-400 hover:text-paper mb-6 inline-flex items-center"
								href={getEventCategoryHref(event.type)}
								icon={<ArrowLeftIcon className="inline-block h-4 w-4 mr-2" />}
								iconPositon="pre"
							>
								Zurück zu den Events
							</Link>

							<CrosshairFrame className="border-hairline bg-panel">
								<div className="h-1.5 w-full" style={{ backgroundColor: accentSpec.accent }} />
								<div className="p-5 sm:p-6 md:p-10">
									<div className="flex flex-wrap items-center justify-between gap-2 mb-4 font-mono text-[11px] uppercase tracking-[0.14em]">
										<span className="font-bold" style={{ color: accentSpec.textOnDark }}>
											{translate(`event.type.${event.type}`)}
										</span>
										{date && <span className="text-paper/80 font-bold tabular-nums">{date}</span>}
									</div>
									<Heading level="1" className="text-paper mb-3">
										{event.title}
									</Heading>
									{event.location && (
										<p className="flex items-start gap-2 font-mono text-xs uppercase tracking-[0.1em] text-paper/65">
											<MapPinIcon className="h-4 w-4 shrink-0 mt-0.5 text-slightly-rose-400" />
											<span>
												{event.location.name}, {event.location.city}, {event.location.country}
											</span>
										</p>
									)}
									{(event.ticketingUrl || event.facebookEventUrl) && (
										<ButtonGroup className="md:w-fit mt-8 justify-start">
											{event.ticketingUrl && (
												<Button
													type="danger"
													link={{
														href: event.ticketingUrl,
														icon: <TicketIcon className="inline h-4 w-4 ml-2" />,
													}}
												>
													Tickets Kaufen
												</Button>
											)}
											{event.facebookEventUrl && (
												<Button
													type="black"
													className="border-paper/30"
													link={{
														href: event.facebookEventUrl,
														icon: <ArrowRightIcon className="inline h-4 w-4 ml-2" />,
													}}
												>
													Facebook
												</Button>
											)}
										</ButtonGroup>
									)}
								</div>
							</CrosshairFrame>
						</ContentConstraint>
					</section>

					{/* Paper Editorial Body */}
					<div className="bg-paper text-obsidian py-12 md:py-16">
						<ContentConstraint tag="article" useCustomYSpace className="lg:max-w-5xl">
							<div className="border border-hairline-light bg-white p-5 sm:p-6 md:p-10">
								<Richtext as="section" content={event.content} className="max-w-none" />
							</div>

							{event.location && event.location.lat && event.location.lng && (
								<section className="mt-10">
									<div className="border border-obsidian bg-obsidian">
										<div className="h-64 sm:h-80 md:h-96 w-full overflow-clip">
											<Map
												coordinates={[event.location.lng, event.location.lat]}
												title={event.title}
											/>
										</div>
									</div>
								</section>
							)}
						</ContentConstraint>
					</div>
				</PageLayout>
			</ContentProvider>
			<JsonLd
				schema={{
					'@type': 'Event',
					name: event.title,
					description: event.excerpt,
					startDate: event.date,
					endDate: event.endDate || undefined,
					eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
					eventStatus: event.isCanceled
						? 'https://schema.org/EventCancelled'
						: 'https://schema.org/EventScheduled',
					organizer: {
						'@type': 'Organization',
						name: 'Rheinklang',
						url: 'https://rheinklang.events',
					},
					location: {
						'@type': 'Place',
						name: event.location?.name,
						geo: {
							'@type': 'GeoCoordinates',
							latitude: `${event.location?.lat}`,
							longitude: `${event.location?.lng}`,
						},
					},
					offers: {
						'@type': 'Offer',
						url: `${event.ticketingUrl || 'https://fyra.rheinklang.events'}`,
						priceCurrency: 'CHF',
						availability: 'https://schema.org/InStock',
					},
				}}
			/>
		</ErrorBoundary>
	);
};

EventDetailPage.displayName = 'EventsPage';

export default EventDetailPage;
