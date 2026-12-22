import { UserPlusIcon } from '@heroicons/react/24/outline';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { getDiscordPage } from '../../api/pages';
import { Button } from '../../components/Button';
import { ContentConstraint } from '../../components/ContentConstraint';
import { ContentHeader } from '../../components/ContentHeader';
import { PageLayout } from '../../components/layouts/PageLayout';
import { Richtext } from '../../components/Richtext';
import { ContentProvider, getContextualContentProviderFetcher } from '../../components/utils/ContentProvider';
import { ErrorBoundary } from '../../components/utils/ErrorBoundary';

export async function getStaticProps() {
	const getContentProviderProps = getContextualContentProviderFetcher('contactIndex');
	const contentProviderProps = await getContentProviderProps();
	const pageData = await getDiscordPage();

	return {
		props: {
			contentProviderProps,
			pageData,
		},
	};
}

const ContactDiscordPage: NextPage<Awaited<ReturnType<typeof getStaticProps>>['props']> = ({
	contentProviderProps,
	pageData,
}) => {
	const router = useRouter();

	return (
		<ErrorBoundary route={router.asPath}>
			<ContentProvider {...contentProviderProps}>
				<PageLayout
					marketingBanner={contentProviderProps.marketingBanner}
					cta={contentProviderProps.headerConfiguration.cta}
					festivalRedirect={contentProviderProps.headerConfiguration.festivalRedirect}
				>
					<ContentHeader title={pageData.title} text={pageData.description || undefined} />
					<div className="bg-paper py-12 lg:py-16">
						<ContentConstraint useCustomYSpace>
							<div className="flex flex-col gap-10 md:flex-row md:justify-between lg:gap-12">
								<div className="basis-1/2 min-w-0 flex flex-col gap-6 border border-hairline-light bg-white p-5 sm:p-6 md:p-8">
									<Richtext content={pageData.content} className="max-w-none" />
									{pageData.isJoinEnabled && (
										<div>
											<Button type="primary" link={{ href: String(pageData.serverJoinUrl) }}>
												<UserPlusIcon className="w-4 h-4 inline align-middle mr-2" />
												Jetzt beitreten
											</Button>
										</div>
									)}
								</div>
								{pageData.isWidgetEnabled && (
									<div className="w-full md:w-auto overflow-hidden flex items-start justify-center border border-obsidian bg-obsidian p-2">
										<iframe
											// @ts-expect-error - react does not recognize camelCase
											allowtransparency="true"
											src={pageData.widgetEmbedUrl}
											height="500"
											className="w-full max-w-[350px] h-[500px]"
											frameBorder={0}
											sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"
										/>
									</div>
								)}
							</div>
						</ContentConstraint>
					</div>
				</PageLayout>
			</ContentProvider>
		</ErrorBoundary>
	);
};

ContactDiscordPage.displayName = 'ContactDiscordPage';

export default ContactDiscordPage;
