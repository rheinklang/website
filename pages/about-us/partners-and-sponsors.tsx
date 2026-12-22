import classNames from 'classnames';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { getPartnerPage } from '../../api/pages';
import { getLevelClusteredPartners, getPartnerHallOfFame } from '../../api/partners';
import { ContentConstraint } from '../../components/ContentConstraint';
import { ContentHeader } from '../../components/ContentHeader';
import { Heading } from '../../components/Heading';
import { PageLayout } from '../../components/layouts/PageLayout';
import { RawLink } from '../../components/Link';
import { ProfileTeaser } from '../../components/ProfileTeaser';
import { ContentProvider, getContextualContentProviderFetcher } from '../../components/utils/ContentProvider';
import { ErrorBoundary } from '../../components/utils/ErrorBoundary';
import { JsonLd } from '../../components/utils/JsonLd';
import { PartnerLevel, PartnerType } from '../../graphql';
import { useTranslation } from '../../hooks/useTranslation';
import { CURRENT_YEAR } from '../../utils/date';

export async function getStaticProps() {
	const partners = await getLevelClusteredPartners();
	const hallOfFame = await getPartnerHallOfFame();
	const pageData = await getPartnerPage();

	const getContentProviderProps = getContextualContentProviderFetcher('partners');
	const contentProviderProps = await getContentProviderProps();

	return {
		props: {
			contentProviderProps,
			pageData,
			partners,
			hallOfFame,
		},
	};
}

const LEVEL_ORDER = [
	PartnerLevel.Diamond,
	PartnerLevel.Platinum,
	PartnerLevel.Gold,
	PartnerLevel.Silver,
	PartnerLevel.Bronze,
];

const PartnersAndSponsorsPage: NextPage<Awaited<ReturnType<typeof getStaticProps>>['props']> = ({
	contentProviderProps,
	partners,
	hallOfFame,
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
					<ContentHeader title={pageData.title} text={pageData.description || undefined} />
					<section className="bg-paper">
						{LEVEL_ORDER.map((level, levelIndex) =>
							partners.cluster[level].length === 0 ? null : (
								<div
									key={level + partners.cluster[level].length}
									className={classNames('border-hairline-light py-12 md:py-16', {
										'border-b': levelIndex !== LEVEL_ORDER.length - 1,
									})}
								>
									<ContentConstraint tag="section" useCustomYSpace>
										<div className="border-b border-obsidian pb-3 mb-8">
											<Heading level="2" visualLevel="3" className="text-obsidian">
												{level}
											</Heading>
										</div>
										<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
											{partners.cluster[level]
												.sort((a, b) => {
													const textA = a.title.toUpperCase();
													const textB = b.title.toUpperCase();
													return textA < textB ? -1 : textA > textB ? 1 : 0;
												})
												.sort((entry) => (entry.type === PartnerType.Mainsponsor ? -1 : 1))
												.map((partner) => (
													<article
														key={`${level}-${partner.title}`}
														className={classNames({
															'sm:col-span-2 lg:col-span-3 xl:col-span-4':
																partner.type === PartnerType.Mainsponsor,
														})}
													>
														<ProfileTeaser
															name={partner.title}
															role={translate(`partner.type.${partner.type}`)}
															description={partner.role}
															image={partner.logo?.path || 'TODO_FALLBACK_IMAGE'}
															imageMode="contain"
															imageBackgroundColor={
																partner.backgroundFillColor || undefined
															}
															starred={partner.type === PartnerType.Mainsponsor}
															isActive={
																partner.left && partner.left < CURRENT_YEAR
																	? false
																	: true
															}
															href={partner.homepage}
														/>
														<JsonLd
															schema={{
																'@type': 'ImageObject',
																contentUrl: partner.logo?.path,
																copyrightHolder: {
																	'@type': 'Organization',
																	name: partner.title,
																	url: partner.homepage,
																},
																creator: {
																	'@type': 'Organization',
																	name: partner.title,
																	url: partner.homepage,
																},
															}}
														/>
													</article>
												))}
										</div>
									</ContentConstraint>
								</div>
							)
						)}
					</section>
					<section className="bg-white border-t border-hairline-light py-12 md:py-16">
						<ContentConstraint useCustomYSpace>
							<Heading
								level="2"
								visualLevel="3"
								className="text-obsidian pb-3 border-b border-obsidian mb-6"
							>
								Ehemalige
							</Heading>
							<ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 font-mono text-xs uppercase tracking-[0.08em]">
								{hallOfFame.map((partner) => (
									<li key={partner.title} className="border border-hairline-light bg-white px-4 py-3">
										<RawLink
											href={partner.homepage}
											className="text-obsidian hover:text-sea-green-500 transition-colors flex items-baseline justify-between gap-2 w-full"
										>
											<span className="font-bold min-w-0 break-words">{partner.title}</span>
											{partner.left && partner.left > 0 ? (
												<span className="text-gray-400 tabular-nums shrink-0 whitespace-nowrap">
													{partner.since === partner.left
														? `(${partner.since})`
														: `(${partner.since}–${partner.left})`}
												</span>
											) : partner.since && partner.since > 0 ? (
												<span className="text-gray-400 tabular-nums shrink-0 whitespace-nowrap">
													({partner.since})
												</span>
											) : null}
										</RawLink>
									</li>
								))}
							</ul>
						</ContentConstraint>
					</section>
				</PageLayout>
			</ContentProvider>
		</ErrorBoundary>
	);
};

PartnersAndSponsorsPage.displayName = 'PartnersAndSponsorsPage';

export default PartnersAndSponsorsPage;
