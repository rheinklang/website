import { ArrowRightIcon } from '@heroicons/react/24/outline';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { getPaginatedArticles } from '../api/articles';
import { getLatestEvents } from '../api/events';
import { getHomePage } from '../api/pages';
import { ArticleExcerpt } from '../components/ArticleExcerpt';
import { Button } from '../components/Button';
import { ButtonGroup } from '../components/ButtonGroup';
import { ContentConstraint } from '../components/ContentConstraint';
import { CrosshairFrame } from '../components/CrosshairFrame';
import { EventExcerpt } from '../components/EventExcerpt';
import { Heading } from '../components/Heading';
import { Hero } from '../components/Hero';
import { PageLayout } from '../components/layouts/PageLayout';
import { RecommendedContentHero } from '../components/RecommendedContentHero';
import { getContextualContentProviderFetcher, ContentProvider } from '../components/utils/ContentProvider';
import { ErrorBoundary } from '../components/utils/ErrorBoundary';
import { useTranslation } from '../hooks/useTranslation';
import { StaticRoutes } from '../utils/routes';

export async function getStaticProps() {
	const getContentProviderProps = getContextualContentProviderFetcher('home');
	const contentProviderProps = await getContentProviderProps();
	const latestArticles = await getPaginatedArticles(0, 3);
	const latestEvents = await getLatestEvents(5);
	const pageData = await getHomePage();

	return {
		props: {
			contentProviderProps,
			latestArticles,
			latestEvents,
			pageData,
		},
	};
}

const HomePage: NextPage<Awaited<ReturnType<typeof getStaticProps>>['props']> = ({
	contentProviderProps,
	latestArticles,
	latestEvents,
	pageData,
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
					{pageData.heroTitle && pageData.heroText && (
						<Hero
							title={pageData.heroTitle}
							text={[pageData.heroText]}
							image={pageData.heroImage?.path}
							primaryCta={
								pageData.heroPrimaryCta && pageData.heroPrimaryCta.link && pageData.heroPrimaryCta.title
									? {
											link: {
												href: `${pageData.heroPrimaryCta!.link}`,
												icon: <ArrowRightIcon className="inline ml-2 h-4 w-4" />,
												children: <>{`${pageData.heroPrimaryCta.title}`}</>,
											},
										}
									: undefined
							}
							secondaryCta={
								pageData.heroSecondaryCta &&
								pageData.heroSecondaryCta.link &&
								pageData.heroSecondaryCta.title
									? {
											link: {
												href: `${pageData.heroSecondaryCta.link}`,
												children: <>{`${pageData.heroSecondaryCta.title}`}</>,
											},
										}
									: undefined
							}
						/>
					)}

					{pageData.eventShowcase && (
						<div className="bg-obsidian border-b border-hairline">
							<RecommendedContentHero
								label={translate('common.heading.nextEvent')}
								title={pageData.eventShowcase.title}
								text={[pageData.eventShowcase.excerpt]}
								date={pageData.eventShowcase.date}
								link={`${StaticRoutes.EVENT_DETAIL}/${pageData.eventShowcase.slug}`}
								image={pageData.eventShowcase.image}
							/>
						</div>
					)}

					{latestEvents.length > 0 && (
						<section className="bg-paper text-obsidian py-12 md:py-16 border-b border-hairline-light">
							<ContentConstraint useCustomYSpace>
								<div className="border-b border-obsidian pb-3 mb-8">
									<Heading level="2" visualLevel="3" className="text-obsidian">
										{translate('navigation.events.title')}
									</Heading>
								</div>
								<CrosshairFrame
									className="border-hairline-light bg-white"
									crosshairColorClassName="bg-sea-green-500"
								>
									{latestEvents.map((event, idx) => (
										<EventExcerpt
											key={event._id}
											date={event.date}
											endDate={event.endDate}
											category={event.type || 'unknown'}
											location={event.location}
											description={event.excerpt}
											slug={event.slug}
											href={event.href}
											title={event.title}
											index={idx}
											total={latestEvents.length}
										/>
									))}
								</CrosshairFrame>
							</ContentConstraint>
						</section>
					)}

					<section data-nosnippet className="bg-white text-obsidian py-12 md:py-16">
						<ContentConstraint useCustomYSpace>
							<div className="border-b border-obsidian pb-3 mb-8">
								<Heading level="2" visualLevel="3" className="text-obsidian">
									{translate('common.heading.latestArticles')}
								</Heading>
							</div>
							<div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
								{latestArticles.map((article, index) => (
									<ArticleExcerpt
										key={index + article._created + article.slug}
										slug={article.slug}
										title={article.title}
										description={article.excerpt}
										authorName={article.author?.fullName || 'Rheinklang Team'}
										authorImage={article.author?.image?.path || 'TODO PLACEHOLDER'}
										creationDate={article._created}
										category={article.category}
										image={article.image?.path || 'TODO FALLBACK'}
										readingTime={article.readingTime}
									/>
								))}
							</div>
							<ButtonGroup className="mt-10 md:mt-12">
								<Button
									type="black"
									link={{
										href: `${StaticRoutes.BLOG}/page/1`,
										icon: <ArrowRightIcon className="inline ml-2 h-4 w-4" />,
										children: translate('common.action.toAllArticles'),
									}}
								/>
							</ButtonGroup>
						</ContentConstraint>
					</section>
				</PageLayout>
			</ContentProvider>
		</ErrorBoundary>
	);
};

HomePage.displayName = 'HomePage';

export default HomePage;
