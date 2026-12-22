import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { getFestivalsOverview } from '../api/festival';
import { ContentConstraint } from '../components/ContentConstraint';
import { ContentHeader } from '../components/ContentHeader';
import { Image } from '../components/Image';
import { PageLayout } from '../components/layouts/PageLayout';
import { RawLink } from '../components/Link';
import { getContextualContentProviderFetcher, ContentProvider } from '../components/utils/ContentProvider';
import { ErrorBoundary } from '../components/utils/ErrorBoundary';
import { StaticRoutes } from '../utils/routes';

export async function getStaticProps() {
	const getContentProviderProps = getContextualContentProviderFetcher('festivalsOverview');
	const contentProviderProps = await getContentProviderProps();

	const festivals = await getFestivalsOverview();

	return {
		props: {
			contentProviderProps,
			festivals,
		},
	};
}

const FestivalOverviewPage: NextPage<Awaited<ReturnType<typeof getStaticProps>>['props']> = ({
	contentProviderProps,
	festivals,
}) => {
	const router = useRouter();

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
					<ContentHeader title="Das Rheinklang Festival" variant="petrol" />
					<ContentConstraint useCustomYSpace className="py-12 md:py-16">
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
							{festivals.map((festival) => (
								<RawLink
									key={festival.year}
									href={`${StaticRoutes.FESTIVAL_YEAR}/${festival.year}`}
									className="group block border border-hairline hover:border-slightly-rose-400 transition-colors bg-panel"
								>
									<div className="w-full h-64 md:h-72 lg:h-80 relative overflow-hidden">
										<div className="absolute inset-0 bg-obsidian/65 group-hover:bg-sea-green-500/55 transition-colors items-center justify-center flex z-10">
											<h2 className="text-6xl sm:text-7xl md:text-8xl font-mono font-extrabold text-paper tracking-tighter tabular-nums">
												{festival.year}
											</h2>
										</div>
										<Image
											isObjectFitCover
											src={festival.previewImage.path}
											alt={`Rheinklang Festival ${festival.year}`}
										/>
									</div>
								</RawLink>
							))}
						</div>
					</ContentConstraint>
				</PageLayout>
			</ContentProvider>
		</ErrorBoundary>
	);
};

FestivalOverviewPage.displayName = 'FestivalOverviewPage';

export default FestivalOverviewPage;
