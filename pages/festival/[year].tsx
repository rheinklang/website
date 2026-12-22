import type { FC } from 'react';
import type { NextPage, GetStaticPaths, GetStaticPropsContext } from 'next';
import { useRouter } from 'next/router';
import { PartnerType } from '../../graphql';
import { PageLayout } from '../../components/layouts/PageLayout';
import {
	ContentProvider,
	ContentProviderStaticSEOVariables,
	getContextualContentProviderFetcher,
} from '../../components/utils/ContentProvider';
import { ErrorBoundary } from '../../components/utils/ErrorBoundary';
import { getUpcomingEvents } from '../../api/events';
import { ContentConstraint } from '../../components/ContentConstraint';
import { Heading } from '../../components/Heading';
import { Breadcrumb } from '../../components/Breadcrumb';
import { BreadcrumbItem } from '../../components/BreadcrumbItem';
import { CrosshairFrame } from '../../components/CrosshairFrame';
import { PrismCascadeArtwork } from '../../components/artwork/PrismCascadeArtwork';
import { getFestivalByYear, getFestivalYears } from '../../api/festival';
import { Richtext } from '../../components/Richtext';
import { nonNullish } from '../../utils/filter';
import { ProfileTeaser } from '../../components/ProfileTeaser';
import classNames from 'classnames';
import { Image } from '../../components/Image';
import { Button } from '../../components/Button';
import { Link } from '../../components/Link';
import { StaticRoutes } from '../../utils/routes';
import { formatDate, formatDateRange, parseCockpitDate } from '../../utils/date';
import { ButtonGroup } from '../../components/ButtonGroup';
import { TicketIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import { JsonLd } from '../../components/utils/JsonLd';
import { useTranslation } from '../../hooks/useTranslation';

interface LineupEntry {
	artist: string;
	labels: string;
	playtime: string;
}

type FestivalDetail = Awaited<ReturnType<typeof getFestivalByYear>>;

const getLineup = (timetable: FestivalDetail['timetable']): LineupEntry[] =>
	(timetable?.slots?.map((slot) => slot?.value) as LineupEntry[]) || [];

export const getStaticProps = async ({ params }: GetStaticPropsContext) => {
	const year = params && params.year ? `${params.year}` : undefined;

	const allFestivalYears = await getFestivalYears();
	const festival = await getFestivalByYear(year!);
	const lineup = getLineup(festival.timetable);
	const lineupDay2 = getLineup(festival.timetableDay2);
	const artistsSeoString = [...lineup, ...lineupDay2]
		.map((entry) => `${entry.artist} ${entry.labels ? `(${entry.labels})` : ''}`)
		.join(', ');

	const nextEvents = await getUpcomingEvents(3, {});

	const getContentProviderProps = getContextualContentProviderFetcher('festival', {
		year,
		artists: artistsSeoString,
		excerpt: festival.introduction,
		[ContentProviderStaticSEOVariables.OG_IMAGE]: festival.previewImage.path,
	});
	const contentProviderProps = await getContentProviderProps();

	const sponsors = Array.from(festival.sponsors || [])
		.filter(nonNullish)
		.sort((entry) => (entry.type === PartnerType.Mainsponsor ? -1 : 1));

	return {
		props: {
			year,
			lineup,
			lineupDay2,
			sponsors,
			allFestivalYears,
			nextEvents,
			contentProviderProps,
			festival,
		},
	};
};

export const getStaticPaths: GetStaticPaths = async () => {
	const years = await getFestivalYears();

	return {
		fallback: false,
		paths: years.map((year) => ({
			params: { year },
		})),
	};
};

const LineupList: FC<{ entries: LineupEntry[]; polarity?: 'fr' | 'sa' }> = ({ entries, polarity = 'sa' }) => (
	<ol
		data-nosnippet
		className={classNames('divide-y divide-dashed font-mono', {
			'divide-sea-green-500/30': polarity === 'fr',
			'divide-paper/20': polarity === 'sa',
		})}
	>
		{entries.map((entry, idx) => (
			<li
				key={`${entry.playtime}-${idx}`}
				className="flex flex-row items-baseline justify-between gap-3 sm:gap-4 py-3.5"
			>
				<div className="min-w-0">
					<p
						className={classNames('text-sm md:text-base font-bold uppercase tracking-wide break-words', {
							'text-obsidian': polarity === 'fr',
							'text-paper': polarity === 'sa',
						})}
					>
						{entry.artist}
					</p>
					{entry.labels && (
						<p
							className={classNames('text-[11px] uppercase tracking-[0.08em] mt-0.5 break-words', {
								'text-sea-green-500/80': polarity === 'fr',
								'text-paper/65': polarity === 'sa',
							})}
						>
							{entry.labels}
						</p>
					)}
				</div>
				<span
					className={classNames('shrink-0 text-xs md:text-sm font-bold tabular-nums tracking-[0.06em]', {
						'text-sea-green-500': polarity === 'fr',
						'text-slightly-rose-400': polarity === 'sa',
					})}
				>
					{entry.playtime}
				</span>
			</li>
		))}
	</ol>
);

LineupList.displayName = 'LineupList';

const FestivalYearPage: NextPage<Awaited<ReturnType<typeof getStaticProps>>['props']> = ({
	contentProviderProps,
	year,
	festival,
	lineup,
	lineupDay2,
	sponsors,
	allFestivalYears,
}) => {
	const router = useRouter();
	const translate = useTranslation(contentProviderProps.translations);

	return (
		<ErrorBoundary route={router.asPath}>
			<ContentProvider {...contentProviderProps}>
				<PageLayout
					isDarkOnly
					className="bg-obsidian text-paper"
					marketingBanner={contentProviderProps.marketingBanner}
					cta={contentProviderProps.headerConfiguration.cta}
					festivalRedirect={contentProviderProps.headerConfiguration.festivalRedirect}
				>
					<Breadcrumb theme="black">
						<BreadcrumbItem href={StaticRoutes.FESTIVAL}>Festival</BreadcrumbItem>
						<BreadcrumbItem isCurrent>{year}</BreadcrumbItem>
					</Breadcrumb>

					{/* Deep Petrol + Rose Festival Hero */}
					<section className="bg-sea-green-500 text-paper border-b border-sea-green-400/40 py-10 md:py-16">
						<ContentConstraint useCustomYSpace className="max-w-5xl">
							<CrosshairFrame className="border-paper/25 bg-sea-green-600/40">
								<div className="grid grid-cols-1 lg:grid-cols-12">
									<div className="lg:col-span-8 p-5 sm:p-6 md:p-10 border-b lg:border-b-0 lg:border-r border-paper/20 flex flex-col justify-between">
										<div>
											<p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-slightly-rose-400 mb-3 tabular-nums">
												{festival.endDate
													? formatDateRange(festival.date, festival.endDate)
													: formatDate(festival.date)}
											</p>
											<h1 className="font-sans text-2xl min-[375px]:text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight leading-[1.05] mb-4 break-words">
												{festival.title}
											</h1>
											<h2
												data-nosnippet
												className="text-base md:text-lg text-paper/85 leading-relaxed mb-8 max-w-2xl"
											>
												{festival.introduction}
											</h2>
										</div>

										{(festival.ticketingUrl || festival.facebookEventUrl) && (
											<div data-nosnippet>
												<ButtonGroup className="justify-start">
													{festival.ticketingUrl && (
														<Button
															type="danger"
															link={{
																href: festival.ticketingUrl,
																children: 'Tickets jetzt kaufen',
																icon: (
																	<TicketIcon className="inline-block w-4 h-4 ml-2" />
																),
															}}
														/>
													)}
													{festival.facebookEventUrl && (
														<Button
															type="black"
															className="border-paper/35"
															link={{
																href: festival.facebookEventUrl,
																children: 'Facebook Event',
																icon: (
																	<UserGroupIcon className="inline-block w-4 h-4 ml-2" />
																),
															}}
														/>
													)}
												</ButtonGroup>
											</div>
										)}
									</div>

									<div className="lg:col-span-4 p-6 flex items-center justify-center bg-sea-green-700/40 brut-scanlines">
										<PrismCascadeArtwork
											variant="petrol"
											animate
											seed={Number(year) || 2027}
											className="w-44 h-44 min-[375px]:w-56 min-[375px]:h-56"
										/>
									</div>
								</div>
							</CrosshairFrame>
						</ContentConstraint>
					</section>

					{/* FR 1 (Petrol Mist Light) + SA 1 (Deep Petrol Dark) Split Timetable */}
					{(lineup.length > 0 || lineupDay2.length > 0) && (
						<section className="py-12 md:py-16 border-b border-hairline" data-nosnippet>
							<ContentConstraint useCustomYSpace className="max-w-5xl">
								<div className="border-b border-hairline pb-3 mb-8">
									<Heading level="2" visualLevel="3" className="text-paper">
										Timetable
									</Heading>
								</div>

								{lineup.length > 0 && lineupDay2.length > 0 ? (
									<div className="grid grid-cols-1 lg:grid-cols-2 border border-sea-green-400">
										<section className="bg-petrol-mist text-obsidian p-4 sm:p-6 md:p-8 border-b lg:border-b-0 lg:border-r border-sea-green-500">
											<div className="border-b border-sea-green-500 pb-3 mb-4">
												<Heading level="3" visualLevel="4" className="text-sea-green-500">
													Freitag
												</Heading>
											</div>
											<LineupList entries={lineup} polarity="fr" />
										</section>

										<section className="bg-sea-green-500 text-paper p-4 sm:p-6 md:p-8">
											<div className="border-b border-paper/25 pb-3 mb-4">
												<Heading level="3" visualLevel="4" className="text-paper">
													Samstag
												</Heading>
											</div>
											<LineupList entries={lineupDay2} polarity="sa" />
										</section>
									</div>
								) : (
									<div className="border border-sea-green-400 bg-sea-green-500 p-4 sm:p-6 md:p-8">
										<LineupList entries={lineup} polarity="sa" />
									</div>
								)}
							</ContentConstraint>
						</section>
					)}

					{/* Editorial Story & Preview Image */}
					<section className="py-12 md:py-16 border-b border-hairline">
						<ContentConstraint useCustomYSpace className="max-w-5xl">
							<div className="border border-hairline bg-panel mb-10">
								<Image src={festival.previewImage.path} alt={festival.title} className="block w-full" />
							</div>
							<JsonLd
								schema={{
									'@type': 'ImageObject',
									contentUrl: festival.previewImage.path,
									copyrightHolder: {
										'@type': 'Organization',
										name: 'Rheinklang',
										url: 'https://rheinklang.events',
									},
									creator: {
										'@type': 'Organization',
										name: 'Rheinklang',
										url: 'https://rheinklang.events',
									},
								}}
							/>

							{festival.text && (
								<div className="mb-10">
									<Richtext
										content={festival.text}
										className="max-w-none prose-invert prose-headings:font-mono prose-headings:uppercase prose-headings:text-paper prose-p:text-paper/85 prose-a:text-slightly-rose-400 prose-strong:text-paper prose-ul:text-paper/85 prose-ol:text-paper/85 prose-li:text-paper/85 prose-table:text-paper prose-th:text-paper prose-td:text-paper/85 prose-blockquote:text-paper/75 prose-hr:border-hairline"
									/>
								</div>
							)}

							{festival.drinkMenuImage && festival.drinkMenuImage.path && (
								<div data-nosnippet className="mt-12">
									<Heading level="2" visualLevel="3" className="text-paper mb-6">
										Getränkekarte
									</Heading>
									<div className="border border-hairline bg-panel">
										<Image
											src={festival.drinkMenuImage.path}
											alt={`Drinks at ${festival.title}`}
											className="block w-full"
										/>
									</div>
								</div>
							)}
						</ContentConstraint>
					</section>

					{/* Sponsors */}
					{sponsors.length > 0 && (
						<section className="bg-paper text-obsidian py-12 md:py-16 border-b border-hairline-light">
							<ContentConstraint useCustomYSpace className="max-w-5xl">
								<div className="border-b border-obsidian pb-3 mb-8">
									<Heading level="2" visualLevel="3" className="text-obsidian">
										Sponsoren
									</Heading>
								</div>
								<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
									{sponsors.map((sponsor) => (
										<ProfileTeaser
											key={sponsor.title}
											image={sponsor.logo?.path!}
											name={sponsor.title}
											role={translate(`partner.type.${sponsor.type}`)}
											href={sponsor.homepage}
											imageBackgroundColor={sponsor.backgroundFillColor || undefined}
											starred={sponsor.type === PartnerType.Mainsponsor}
											imageMode="contain"
											className={classNames({
												'md:col-span-2 lg:col-span-3': sponsor.type === PartnerType.Mainsponsor,
											})}
										/>
									))}
								</div>
							</ContentConstraint>
						</section>
					)}

					{/* Impressions */}
					{festival.impressions && festival.impressions.assets && (
						<section className="bg-obsidian py-12 md:py-16 border-b border-hairline">
							<ContentConstraint useCustomYSpace className="max-w-5xl">
								<Heading level="2" visualLevel="3" className="text-paper mb-8">
									Impressionen
								</Heading>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									{festival.impressions.assets.map((item) => (
										<div
											key={item?.value?._id}
											className="aspect-video bg-panel border border-hairline overflow-hidden"
										>
											<Image
												isObjectFitCover
												src={item?.value?.path}
												alt={item?.value?.description}
											/>
										</div>
									))}
								</div>
							</ContentConstraint>
						</section>
					)}

					{/* Alle Festivals */}
					<section className="bg-panel py-12 md:py-16">
						<ContentConstraint useCustomYSpace className="max-w-5xl">
							<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-hairline bg-obsidian p-6">
								<Heading level="2" visualLevel="5" className="text-paper">
									Alle Festivals
								</Heading>
								<ul className="flex flex-wrap gap-2 font-mono">
									{allFestivalYears.map((yearIndex) => (
										<li key={yearIndex}>
											<Link
												href={`${StaticRoutes.FESTIVAL_YEAR}/${yearIndex}`}
												className={classNames(
													'inline-flex items-center px-3.5 py-2 border text-xs font-bold uppercase tracking-[0.1em] tabular-nums transition-colors',
													{
														'bg-slightly-rose-400 text-obsidian border-slightly-rose-400':
															year === yearIndex,
														'border-hairline text-paper/80 hover:border-slightly-rose-400 hover:text-slightly-rose-400':
															year !== yearIndex,
													}
												)}
											>
												{yearIndex}
											</Link>
										</li>
									))}
								</ul>
							</div>
						</ContentConstraint>
					</section>
				</PageLayout>
			</ContentProvider>
			<JsonLd
				schema={{
					'@type': 'Event',
					name: `Rheinklang Festival ${festival.year}`,
					description: festival.introduction,
					startDate: parseCockpitDate(festival.date).toISOString(),
					eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
					eventStatus: 'https://schema.org/EventScheduled',
					organizer: {
						'@type': 'Organization',
						name: 'Rheinklang',
						url: 'https://rheinklang.events',
					},
					location: {
						'@type': 'Place',
						name: festival.location?.name || 'Rheinauen Park Widnau',
						geo: {
							'@type': 'GeoCoordinates',
							latitude: `${festival.location?.lat}`,
							longitude: `${festival.location?.lng}`,
						},
					},
					offers: {
						'@type': 'Offer',
						url: `${festival.ticketingUrl || 'https://fyra.rheinklang.events'}`,
						priceCurrency: 'CHF',
						availability: 'https://schema.org/InStock',
					},
				}}
			/>
		</ErrorBoundary>
	);
};

FestivalYearPage.displayName = 'FestivalYearPage';

export default FestivalYearPage;
